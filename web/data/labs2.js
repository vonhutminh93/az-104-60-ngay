/* LABS chi tiết — Ngày 17–27 (Storage) */
window.LABS = window.LABS || {};

window.LABS[17] = {
    title: 'Tạo storage account & thử redundancy',
    intro: 'Mục tiêu: tạo account, đổi redundancy, thấy endpoint primary/secondary.',
    tasks: [
        {
            t: 'Tạo account Standard_ZRS', time: '6 phút',
            cmds: [{ label: 'Tạo', code: 'az group create -n rg-st -l southeastasia\naz storage account create -n staz104red -g rg-st -l southeastasia \\\n  --sku Standard_ZRS --kind StorageV2' }],
            expect: 'ProvisioningState Succeeded. Tên account duy nhất toàn cầu (3–24 ký tự thường/số).',
            warn: 'Tên bị trùng toàn cầu → lỗi. Thêm số may mắn, vd staz104red123.',
        },
        {
            t: 'Xem endpoint 4 dịch vụ', time: '4 phút',
            do: ['Portal → staz104red → Endpoints → ghi lại blob/file/queue/table.'],
            expect: 'Dạng https://staz104red.blob.core.windows.net/...',
        },
        {
            t: 'Đổi sang GRS và tìm secondary', time: '6 phút',
            cmds: [{ label: 'Đổi SKU', code: 'az storage account update -n staz104red -g rg-st --sku Standard_GRS' }],
            expect: 'Xuất hiện endpoint <b>secondary</b> (staz104red-secondary).',
            warn: 'Chưa bật RA → thử đọc secondary khi chưa failover sẽ bị từ chối.',
        },
    ],
    checklist: ['Account tạo được, ZRS → GRS.', 'Thấy endpoint secondary.', 'Giải thích được ZRS chống cháy DC, GRS chống cháy region.'],
    cleanup: ['<code>az group delete -n rg-st --yes --no-wait</code>.'],
};

window.LABS[18] = {
    title: 'Khoá storage bằng firewall và xoay key',
    intro: 'Mục tiêu: default-deny + cho subnet/IP cụ thể, và xoay key không downtime.',
    prereq: ['1 storage account (tạo lại như ngày 17) + 1 VNet + 1 VM trong subnet để test.'],
    tasks: [
        {
            t: 'Đặt default Deny', time: '6 phút',
            cmds: [{ label: 'Deny + mở IP của bạn', code: 'az storage account update -n <st> -g rg-st --default-action Deny\nMYIP=$(curl -s ifconfig.me)\naz storage account network-rule add -n <st> -g rg-st --ip-address $MYIP' }],
            expect: 'Máy có IP $MYIP đọc được; đổi sang 4G (IP khác) → bị chặn.',
        },
        {
            t: 'Service endpoint cho subnet', time: '8 phút',
            cmds: [{ label: 'Bật endpoint + rule subnet', code: 'az network vnet subnet update -g rg-st --vnet-name vnet-x \\\n  --name subnet-vm --service-endpoints Microsoft.Storage\naz storage account network-rule add -n <st> -g rg-st \\\n  --vnet-name vnet-x --subnet subnet-vm' }],
            expect: 'VM trong subnet truy cập storage qua đường riêng Azure.',
        },
        {
            t: 'Xoay key không downtime', time: '6 phút',
            do: ['Ghi key1 vào app đang chạy → regenerate key2 → chuyển app sang key2 → regenerate key1.'],
            cmds: [{ label: 'Xem & xoay', code: 'az storage account keys list -n <st> -g rg-st --query "[].{n:keyName,value:value}" -o table\naz storage account keys renew -n <st> -g rg-st --key key2' }],
            expect: 'Luôn còn 1 key sống → app không đứt.',
        },
    ],
    checklist: ['Default Deny chặn máy lạ.', 'Subnet + service endpoint cho phép VM.', 'Xoay key luân phiên không downtime.'],
    cleanup: ['<code>az group delete -n rg-st --yes --no-wait</code> (xoá cả VM/storage/VNet).'],
};

window.LABS[19] = {
    title: 'Phát SAS và thu hồi bằng stored policy',
    intro: 'Mục tiêu: tạo SAS, chứng minh SAS thường không thu hồi được, nhưng SAS tham chiếu policy thì có.',
    prereq: ['1 storage + 1 container <code>bao-cao</code> + 1 blob.'],
    tasks: [
        {
            t: 'SAS đọc 5 phút', time: '6 phút',
            cmds: [{ label: 'SAS quyền r, hạn ngắn', code: 'az storage blob generate-sas -n <st> -c bao-cao -n q4.pdf \\\n  --permissions r --expiry $(date -u -d "+5 min" +%Y-%m-%dT%H:%MZ) --https-only' }],
            expect: 'URL SAS mở được blob; sau 5 phút → hết hạn (403).',
        },
        {
            t: 'Stored access policy', time: '6 phút',
            cmds: [{ label: 'Tạo policy', code: 'az storage container policy create -n <st> -c bao-cao \\\n  --name doi-tac --permissions r --expiry $(date -u -d "+30 days" +%Y-%m-%dT%H:%MZ)' }],
            expect: 'Policy lưu trên container.',
        },
        {
            t: 'SAS tham chiếu policy → thu hồi tức thì', time: '8 phút',
            do: [
                'Tạo SAS dùng --policy-name doi-tac → mở URL được.',
                'Xoá policy → mở lại URL ngay lập tức chết.',
            ],
            cmds: [
                { label: 'SAS theo policy', code: 'az storage blob generate-sas -n <st> -c bao-cao -n q4.pdf \\\n  --policy-name doi-tac --https-only' },
                { label: 'Thu hồi', code: 'az storage container policy delete -n <st> -c bao-cao --name doi-tac' },
            ],
            expect: 'URL chết dù chưa tới hạn → stored policy là "công tắc thu hồi".',
            warn: 'SAS KHÔNG tham chiếu policy thì không thu hồi được từng cái — chỉ còn cách xoay account key.',
        },
    ],
    checklist: ['SAS hết hạn đúng giờ.', 'SAS theo policy chết ngay khi xoá policy.', 'User delegation SAS là an toàn nhất (chỉ blob).'],
    cleanup: ['Xoá container/blob test. Giữ storage cho ngày 21.'],
};

window.LABS[20] = {
    title: 'Mount Azure Files và phân quyền',
    intro: 'Mục tiêu: tạo file share, mount từ máy bạn, hiểu 2 lớp quyền.',
    prereq: ['Dùng storage account ngày 19 (bật thêm Files).'],
    tasks: [
        {
            t: 'Tạo share', time: '5 phút',
            cmds: [{ label: 'Share 100GB', code: 'az storage share create -n <st> --name phong-van-thu --quota 100' }],
            expect: 'Share xuất hiện trong portal File shares.',
        },
        {
            t: 'Mount bằng key', time: '8 phút',
            do: [
                'Windows: Command Prompt (admin). Linux: dùng mount.cifs.',
                'Lấy access key từ portal → dán vào lệnh.',
            ],
            cmds: [
                { label: 'Windows', code: 'net use Z: \\\\<st>.file.core.windows.net\\phong-van-thu /user:Azure\\<st> <key1>' },
                { label: 'Linux', code: 'sudo mount -t cifs //<st>.file.core.windows.net/phong-van-thu /mnt/s \\\n  -o username=<st>,password=<key1>,vers=3.0' },
            ],
            expect: 'Ổ Z: (hoặc /mnt/s) hiện ra, copy file vào → thấy trong portal Storage browser.',
            warn: 'Port SMB 445 hay bị ISP chặn → mount từ mạng nhà có thể fail. Đây là lý do cần identity-based + VPN.',
        },
        {
            t: 'Đọc về 2 lớp quyền', time: '6 phút',
            do: ['Docs: share-level (Storage File Data SMB Share Reader/Contributor) rồi tới file-level ACL.'],
            expect: 'Nắm: key = full quyền, identity-based mới phân quyền per-user.',
        },
    ],
    checklist: ['Mount thành công (hoặc ghi nhận lỗi 445).', 'Copy file 2 chiều.', 'Biết khi nào dùng Azure File Sync.'],
    cleanup: ['<code>net use Z: /delete</code> hoặc <code>sudo umount /mnt/s</code>.'],
};

window.LABS[21] = {
    title: 'Blob access level và 3 loại blob',
    intro: 'Mục tiêu: thấy khác nhau Private / Blob / Container bằng cách mở URL ẩn danh.',
    prereq: ['Storage ngày 19.'],
    tasks: [
        {
            t: 'Container Private', time: '5 phút',
            do: ['Tạo container <code>tai-lieu</code> (private), upload 1 ảnh → mở URL trong tab ẩn danh.'],
            cmds: [{ label: 'Upload', code: 'az storage blob upload -n <st> -c tai-lieu -n anh.png --file anh.png' }],
            expect: '404/403 — private không ai đọc ẩn danh.',
        },
        {
            t: 'Đổi Blob level', time: '6 phút',
            do: ['Container → Change access level → <b>Blob</b> → mở URL ảnh ẩn danh.'],
            expect: 'Đọc blob qua URL <b>được</b>, nhưng thử <code>?comp=list</code> (liệt kê) → vẫn bị chặn.',
        },
        {
            t: 'Đổi Container level', time: '5 phút',
            do: ['Đổi sang <b>Container</b> → thử ?comp=list.'],
            expect: 'Liệt kê được mọi blob trong container.',
        },
        {
            t: 'Tắt public ở cấp account', time: '5 phút',
            do: ['Storage → Configuration → <b>Allow blob public access = Disabled</b>.'],
            expect: 'Mọi URL ẩn danh chết bất kể container setting → công tắc account thắng.',
        },
    ],
    checklist: ['Private/Blob/Container khác nhau rõ.', 'Account-level tắt public override container.', 'Phân biệt block/append/page bằng lời.'],
    cleanup: ['Bật lại Allow public nếu cần, hoặc để Disabled (an toàn hơn).'],
};

window.LABS[22] = {
    title: 'Tier, rehydrate archive và lifecycle rule',
    intro: 'Mục tiêu: đẩy blob vào archive, thử đọc (thất bại), rehydrate, và viết lifecycle.',
    prereq: ['Container <code>logs</code> trong storage ngày 19.'],
    tasks: [
        {
            t: 'Đẩy blob vào archive', time: '5 phút',
            cmds: [{ label: 'Set tier Archive', code: 'az storage blob upload -n <st> -c logs -n cuoi-nam.log --content "log"\naz storage blob set-tier -n <st> -c logs -n cuoi-nam.log --tier Archive' }],
            expect: 'Blob chuyển archive.',
        },
        {
            t: 'Thử đọc → thất bại', time: '4 phút',
            do: ['Tải blob archive trực tiếp.'],
            expect: 'Lỗi "blob is offline / cannot download from archive" → archive là OFFLINE.',
        },
        {
            t: 'Rehydrate High priority', time: '(chờ)',
            cmds: [{ label: 'Rehydrate', code: 'az storage blob set-tier -n <st> -c logs -n cuoi-nam.log \\\n  --tier Hot --rehydrate-priority High' }],
            expect: '< 1 giờ (blob nhỏ) blob đọc lại được.',
        },
        {
            t: 'Lifecycle rule', time: '10 phút',
            do: ['Storage → Data lifecycle management → Add rule: prefix logs/, sau 30 ngày → Cool, 365 → Archive, 2555 → Delete.'],
            expect: 'Rule lưu và chạy mỗi ngày một lần.',
            warn: 'Cool tối thiểu 30 ngày, archive 180 ngày — xoá sớm bị early deletion penalty.',
        },
    ],
    checklist: ['Archive đọc ngay không được.', 'Rehydrate High kéo blob lên Hot.', 'Lifecycle rule đã lưu.'],
    cleanup: ['Xoá rule nếu muốn, giữ container logs.'],
};

window.LABS[23] = {
    title: 'Xoá nhầm & cứu: soft delete, versioning, snapshot',
    intro: 'Mục tiêu: bật cả 3, gây hoạ rồi cứu — thấy rõ mỗi cơ chế trả lời câu hỏi nào.',
    prereq: ['Container <code>quan-trong</code> trong storage ngày 19.'],
    tasks: [
        {
            t: 'Bật soft delete + versioning', time: '6 phút',
            cmds: [
                { label: 'Soft delete blob 7 ngày', code: 'az storage blob service-properties delete-policy update \\\n  -n <st> --enable true --days-retained 7' },
                { label: 'Versioning', code: 'az storage account blob-service-properties update \\\n  -n <st> -g rg-st --enable-versioning true' },
            ],
            expect: 'Cả hai bật.',
        },
        {
            t: 'Ghi đè → versioning cứu', time: '8 phút',
            do: ['Upload q4.pdf nội dung v1, upload đè v2 → xem Version ID cũ → Promote bản đầu.'],
            expect: 'Bản cũ trở lại làm current → trả lời "ghi đè thì sao".',
        },
        {
            t: 'Xoá → soft delete cứu', time: '8 phút',
            do: ['Xoá blob → Storage browser bật "Show deleted blobs" → Undelete.'],
            cmds: [{ label: 'Undelete CLI', code: 'az storage blob list -n <st> -c quan-trong --include d -o table\naz storage blob undelete -n <st> -c quan-trong -n q4.pdf' }],
            expect: 'Blob hồi sinh → trả lời "xoá nhầm thì sao".',
        },
        {
            t: 'Snapshot', time: '5 phút',
            do: ['Chụp snapshot, sửa blob gốc, đọc snapshot.'],
            cmds: [{ label: 'Snapshot', code: 'az storage blob snapshot -n <st> -c quan-trong -n q4.pdf' }],
            expect: 'Snapshot giữ nội dung tại thời điểm chụp (thủ công).',
        },
    ],
    checklist: ['Versioning cứu ghi đè.', 'Soft delete cứu xoá.', 'Snapshot là bản chụp chủ động.', 'Immutability = không ai xoá được (đọc docs).'],
    cleanup: ['Xoá snapshot/version không cần thiết để đỡ tốn lưu trữ.'],
};

window.LABS[24] = {
    title: 'Object replication & encryption',
    intro: 'Mục tiêu: copy blob giữa 2 account khác region, xem encryption mặc định.',
    prereq: ['2 storage account: stnguon (SEA), stdich (Japan East).'],
    tasks: [
        {
            t: 'Bật điều kiện replication', time: '6 phút',
            cmds: [{ label: 'Versioning + change feed cả 2', code: 'for s in stnguon stdich; do az storage account blob-service-properties update \\\n  -n $s -g rg-st --enable-versioning true --enable-change-feed true; done' }],
            expect: 'Cả 2 account sẵn sàng (thiếu là replication báo lỗi).',
        },
        {
            t: 'Tạo replication policy', time: '10 phút',
            do: ['Portal → stnguon → Object replication → Add: container nguồn → container đích, rule prefix.'],
            expect: 'Upload blob vào nguồn → sau ít phút thấy ở đích.',
            warn: 'Replication ASYNC — có độ trễ, không tức thì.',
        },
        {
            t: 'Xem encryption mặc định', time: '5 phút',
            cmds: [{ label: 'Encryption settings', code: 'az storage account show -n stnguon -g rg-st --query encryption' }],
            expect: 'serviceEncryptionType = AES256, keySource = Microsoft (MMK). Không tắt được.',
        },
    ],
    checklist: ['Blob replicate sang account khác region.', 'Encryption at rest luôn bật.', 'CMK cần Key Vault + purge protection.'],
    cleanup: ['<code>az group delete -n rg-st --yes --no-wait</code> (xoá 2 account).'],
};

window.LABS[25] = {
    title: 'AzCopy copy & sync',
    intro: 'Mục tiêu: dùng AzCopy đẩy hàng loạt file, và thấy sync làm đích giống nguồn.',
    prereq: ['Cài AzCopy (tải từ docs) hoặc dùng trong Cloud Shell.'],
    tasks: [
        {
            t: 'Cài & login', time: '6 phút',
            cmds: [{ label: 'Kiểm tra', code: 'azcopy --version\nazcopy login   # hoặc dùng SAS' }],
            expect: 'AzCopy sẵn sàng.',
        },
        {
            t: 'Copy cả thư mục', time: '6 phút',
            do: ['Tạo 20 file local → copy lên container bằng SAS.'],
            cmds: [{ label: 'Copy recursive', code: 'azcopy copy "./thu-muc" "https://<st>.blob.core.windows.net/data?<SAS>" --recursive' }],
            expect: 'Thanh progress đa luồng, xong có summary.',
        },
        {
            t: 'Sync xoá file thừa', time: '8 phút',
            do: ['Xoá 3 file local, thêm 2 file → chạy sync --delete-destination → container khớp local.'],
            cmds: [{ label: 'Sync', code: 'azcopy sync "./thu-muc" "https://<st>.blob.core.windows.net/data?<SAS>" \\\n  --delete-destination true' }],
            expect: 'Container giống hệt nguồn — đó là khác biệt copy vs sync.',
        },
    ],
    checklist: ['Copy hàng loạt chạy.', 'Sync --delete-destination đồng bộ 1 chiều.', 'Copy blob→blob là server-side.'],
    cleanup: ['Xoá container data nếu dọn.'],
};

window.LABS[26] = {
    title: 'Quiz Storage + flash-lab',
    intro: 'Làm quiz trên web rồi chạy nhanh 3 thao tác cốt lõi.',
    tasks: [
        { t: 'Quiz trên web', time: '10 phút', do: ['5 câu, ghi câu sai.'], expect: '≥4/5. Sai tier/archive → đọc lại ngày 22.' },
        {
            t: 'Flash-lab', time: '12 phút',
            do: ['Tạo account + container, upload blob, set archive rồi rehydrate, tạo SAS theo policy.'],
            expect: 'Làm không cần mở docs.',
        },
    ],
    checklist: ['Quiz ≥4/5.', 'Thuộc 30/90/180 ngày retention.'],
    cleanup: ['<code>az group delete -n rg-st --yes --no-wait</code> — đây là lúc dọn toàn bộ storage của giai đoạn.'],
};

window.LABS[27] = {
    title: 'Lab tổng hợp Storage cho Contoso',
    intro: 'Ghép Files + Blob + SAS + lifecycle + immutability + firewall. Kiểm chứng từng yêu cầu bằng thao tác thật.',
    prereq: ['1 storage account mới + 1 VNet + 1 VM trong subnet.'],
    tasks: [
        { t: 'Ổ mạng văn thư', time: '10 phút', do: ['Tạo file share, mount, (nếu có domain) bật identity-based + share role.'], expect: 'Mount được, user A không ghi thư mục B.' },
        { t: 'Backup + lifecycle', time: '10 phút', do: ['Container backup, bật soft delete 30 ngày + versioning, lifecycle 30→cool/365→archive.'], expect: 'Rule lưu, blob mới vào backup.' },
        { t: 'SAS cho đối tác', time: '8 phút', do: ['Stored policy + SAS đọc 7 ngày → xoá policy thu hồi.'], expect: 'SAS chết khi xoá policy.' },
        { t: 'Immutability hồ sơ pháp lý', time: '10 phút', do: ['Container version-level immutability locked (unlocked trước để test).'], expect: 'Thử xoá blob → chặn kể cả admin.', warn: 'Locked rồi không gỡ được — chỉ test với container không dùng thật.' },
        { t: 'Khoá firewall', time: '8 phút', do: ['Default Deny + service endpoint subnet VM.'], expect: 'Máy ngoài VNet bị chặn, VM đọc được.' },
    ],
    checklist: ['Cả 6 yêu cầu dựng + kiểm chứng được.', 'Guest/đối tác chỉ đọc đúng phần được giao.', 'Immutability khoá thật.'],
    cleanup: ['<code>az group delete</code> RG storage + VNet. Lưu ý container immutability locked có thể cần hỗ trợ xoá — dùng RG test riêng.'],
};