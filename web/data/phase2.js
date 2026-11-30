/* Giai đoạn 2 · Storage — 15–20% (Ngày 17–27) */
window.DAYS = window.DAYS || [];
window.DAYS.push(
    {
        day: 17, phase: 2, type: 'lesson',
        title: 'Storage account: loại, performance & redundancy',
        summary: 'Storage account là ngôi nhà của Blob, Files, Queue, Table. Chọn đúng loại + redundancy là câu hỏi thiết kế quen của đề.',
        goals: [
            'Nắm 4 dịch vụ dữ liệu: Blob, Files, Queue, Table',
            'Phân biệt Standard/Premium và các loại account',
            'Thuộc bảng redundancy LRS/ZRS/GRS/GZRS/RA-GRS và số bản copy',
        ],
        sections: [
            {
                h: 'Storage account chứa gì?', table: {
                    head: ['Dịch vụ', 'Dùng cho', 'Giao thức'],
                    rows: [
                        ['Blob', 'Object storage: ảnh, video, backup, data lake', 'REST, SDK'],
                        ['Files', 'File share SMB/NFS — thay file server', 'SMB 3.x, NFS 4.1, REST'],
                        ['Queue', 'Hàng đợi message giữa các thành phần app', 'REST'],
                        ['Table', 'NoSQL key-value (nay khuyến nghị Cosmos DB Table API)', 'REST'],
                    ],
                }, body: [
                    'Tên account phải <strong>duy nhất toàn cầu</strong> (vì là DNS endpoint: <code>ten.blob.core.windows.net</code>), 3–24 ký tự chữ thường + số.',
                ]
            },
            {
                h: 'Loại & performance', table: {
                    head: ['Loại', 'Performance', 'Dịch vụ hỗ trợ', 'Redundancy'],
                    rows: [
                        ['Standard general-purpose v2', 'Standard (HDD)', 'Cả 4 — khuyên dùng mặc định', 'LRS/ZRS/GRS/GZRS/RA-*'],
                        ['Premium block blobs', 'Premium (SSD)', 'Blob (block + append)', 'LRS/ZRS'],
                        ['Premium file shares', 'Premium (SSD)', 'Files', 'LRS/ZRS'],
                        ['Premium page blobs', 'Premium (SSD)', 'Page blob (disk VM)', 'LRS/ZRS (khác nhau theo loại)'],
                    ],
                }, body: [
                    'Standard = HDD, độ trễ ~10ms, rẻ — hợp phần lớn workload. Premium = SSD, độ trễ ~1ms — cho database, giao dịch cao. Premium tính tiền theo dung lượng provisioned, Standard theo dung lượng thực dùng.',
                ]
            },
            {
                h: 'Redundancy — bao nhiêu bản copy, ở đâu?', table: {
                    head: ['Loại', 'Bản copy', 'Phạm vi', 'Chịu được'],
                    rows: [
                        ['LRS', '3', '1 datacenter', 'Hỏng rack/disk — KHÔNG chịu được cháy DC'],
                        ['ZRS', '3', '3 AZ trong 1 region', 'Cháy 1 datacenter'],
                        ['GRS', '6 (3+3)', 'Region chính + region pair (async)', 'Thảm hoạ cả region — secondary chỉ đọc sau failover'],
                        ['GZRS', '6 (3+3)', 'ZRS region chính + LRS region pair', 'Cả 2 loại sự cố'],
                        ['RA-GRS / RA-GZRS', '6', 'Như GRS/GZRS + đọc secondary bất kỳ lúc nào', 'Thêm read access (-RA)'],
                    ],
                }, body: [
                    'GRS replicate <strong>bất đồng bộ</strong> sang region pair → có RPO (mất dữ liệu phút gần nhất khi failover). Secondary KHÔNG đọc được trừ khi bật RA- hoặc failover chính thức.',
                    'Durability LRS: 11 số 9 (99.999999999%) trong năm. Chuyển LRS ↔ ZRS ↔ GRS được trong portal; một số chiều chuyển cần thao tác đặc biệt.',
                ]
            },
        ],
        commands: [
            { label: 'Tạo storage account', code: 'az storage account create --name stcontoso2026 --resource-group rg-demo \\\n  --location southeastasia --sku Standard_ZRS --kind StorageV2' },
            { label: 'Xem SKU hỗ trợ theo region', code: 'az storage account list-skus --location southeastasia -o table' },
            { label: 'Đổi redundancy', code: 'az storage account update --name stcontoso2026 -g rg-demo --sku Standard_GRS' },
        ],
        examTips: [
            'Cần đọc secondary mọi lúc → RA-GRS/RA-GZRS (không phải GRS thường).',
            'Chịu cháy 1 datacenter trong region → tối thiểu ZRS.',
            'Premium chỉ LRS/ZRS — không có GRS cho premium.',
            'Tên storage account duy nhất toàn cầu, 3–24 ký tự chữ thường+số.',
            'GRS replication là async — failover có thể mất dữ liệu gần nhất (RPO > 0).',
        ],
        lab: {
            title: 'Chọn redundancy theo tình huống', steps: [
                'Tạo account Standard_ZRS, xem endpoint 4 dịch vụ trong portal.',
                'Đổi sang Standard_GRS — tìm endpoint -secondary trong portal.',
                'Thử đọc secondary (chưa bật RA) → bị từ chối.',
                'Tự trả lời: backup ảnh chịu mất region? → GRS/RA-GRS. File share độ trễ thấp? → Premium ZRS.',
            ]
        },
        links: [
            { label: 'Storage account overview', url: 'https://learn.microsoft.com/azure/storage/common/storage-account-overview' },
            { label: 'Redundancy', url: 'https://learn.microsoft.com/azure/storage/common/storage-redundancy' },
            { label: 'Types of storage accounts', url: 'https://learn.microsoft.com/azure/storage/common/storage-account-overview#types-of-storage-accounts' },
        ],
    },
    {
        day: 18, phase: 2, type: 'lesson',
        title: 'Bảo vệ storage: firewall, VNet & access keys',
        summary: 'Mặc định storage mở public internet. Khoá bằng firewall theo IP/VNet, quản access keys như quản mật khẩu root.',
        goals: [
            'Cấu hình network: public / selected networks / disabled',
            'Hiểu service endpoint cho storage trong VNet',
            'Quản lý & xoay access keys, hiểu rủi ro key lộ',
        ],
        sections: [
            {
                h: 'Ba chế độ network', table: {
                    head: ['Chế độ', 'Ai vào được'],
                    rows: [
                        ['All networks (public)', 'Bất kỳ ai có key/SAS — mặc định'],
                        ['Selected networks', 'Chỉ IP trong danh sách + subnet VNet được chọn (+例外 trusted services)'],
                        ['Disabled (private only)', 'Chỉ qua private endpoint (ngày 48)'],
                    ],
                }, body: [
                    '"Allow Azure services on the trusted services list" = cho một số dịch vụ Azure (Backup, Monitor...) đi qua firewall bằng identity riêng — không phải mọi dịch vụ Azure.',
                    'Firewall rule theo IP public của client. Client trong VNet đi qua <strong>service endpoint Microsoft.Storage</strong> trên subnet → traffic đi backbone Azure, được firewall chấp nhận theo subnet rule.',
                ]
            },
            {
                h: 'Access keys — chìa khoá vạn năng', body: [
                    'Mỗi account có <strong>2 access key</strong> (key1, key2). Key = toàn quyền account (như root password): đọc/ghi/xoá mọi dịch vụ. Lộ key = lộ toàn bộ dữ liệu.',
                    'Vì sao 2 key? Để <strong>xoay vòng không downtime</strong>: app đang dùng key1 → regenerate key2 → chuyển app sang key2 → regenerate key1. Luôn có 1 key sống.',
                    'Best practice: KHÔNG nhúng key vào code; dùng Azure Key Vault + managed identity; ưu tiên Entra ID auth (data plane RBAC) thay key khi có thể; cấp SAS quyền hẹp thay vì đưa key (ngày 19).',
                ]
            },
            {
                h: 'Entra ID auth cho data plane', body: [
                    'Thay vì key/SAS, gán role <strong>Storage Blob Data Contributor/Reader</strong> cho user/app (managed identity) → xác thực bằng Entra token. Kiểm soát tập trung, thu hồi bằng gỡ role, có audit log theo danh tính.',
                ]
            },
        ],
        commands: [
            { label: 'Chỉ cho IP cụ thể', code: 'az storage account network-rule add --account-name stcontoso2026 \\\n  -g rg-demo --ip-address 203.0.113.10\naz storage account update --name stcontoso2026 -g rg-demo --default-action Deny' },
            { label: 'Cho subnet VNet (cần service endpoint)', code: 'az storage account network-rule add --account-name stcontoso2026 \\\n  -g rg-demo --vnet-name vnet-app --subnet subnet-web' },
            { label: 'Xem & xoay key', code: 'az storage account keys list --account-name stcontoso2026 -o table\naz storage account keys renew --account-name stcontoso2026 -g rg-demo --key key2' },
        ],
        examTips: [
            'Xoay key không downtime: dùng 2 key luân phiên.',
            'Firewall chặn theo IP public — máy trong VNet cần service endpoint hoặc private endpoint.',
            'Key = toàn quyền; SAS = quyền hẹp có hạn (ngày 19); Entra RBAC = theo danh tính.',
            'Default action Deny + network rules = mô hình "selected networks".',
        ],
        lab: {
            title: 'Khoá storage từng lớp', steps: [
                'Tạo container + upload 1 file, đọc bằng URL public (nếu cho phép) hoặc key.',
                'Bật firewall: default Deny, thêm IP máy bạn → đọc được; đổi sang mạng khác (4G) → bị chặn.',
                'Regenerate key1 trong lúc đang dùng → request fail; chuyển sang key2 → sống lại.',
                'Gán Storage Blob Data Reader cho user An, dùng az storage blob download --auth-mode login.',
            ]
        },
        links: [
            { label: 'Storage firewalls & VNets', url: 'https://learn.microsoft.com/azure/storage/common/storage-network-security' },
            { label: 'Manage access keys', url: 'https://learn.microsoft.com/azure/storage/common/storage-account-keys-manage' },
            { label: 'Authorize with Entra ID', url: 'https://learn.microsoft.com/azure/storage/blobs/authorize-access-azure-active-directory' },
        ],
    },
    {
        day: 19, phase: 2, type: 'lesson',
        title: 'SAS tokens & stored access policy',
        summary: 'Chia sẻ quyền hẹp, có thời hạn cho người không có tài khoản Azure — không đưa access key. Hiểu 3 loại SAS và cách thu hồi.',
        goals: [
            'Phân biệt user delegation SAS / service SAS / account SAS',
            'Cấu hình permission, thời hạn, IP, protocol cho SAS',
            'Dùng stored access policy để thu hồi service SAS hàng loạt',
        ],
        sections: [
            {
                h: 'SAS là gì?', body: [
                    '<strong>Shared Access Signature</strong> = chuỗi token ký sẵn, gắn vào URL để cấp quyền truy cập tài nguyên storage mà không cần key hay tài khoản: <code>https://...blob.core.windows.net/bao-cao/q4.pdf?sv=...&sig=...</code>.',
                    'Token quy định: quyền gì (read/write/delete/list...), tài nguyên nào, từ giờ nào đến giờ nào, IP nào, protocol nào (HTTPS only).',
                ]
            },
            {
                h: 'Ba loại SAS', table: {
                    head: ['Loại', 'Ký bằng', 'Phạm vi', 'Khuyên dùng'],
                    rows: [
                        ['User delegation SAS', 'Entra ID credentials (user key)', 'Chỉ Blob', '✓ An toàn nhất — không dính account key'],
                        ['Service SAS', 'Account key', '1 dịch vụ (blob/file/queue/table)', 'Khi cần stored access policy'],
                        ['Account SAS', 'Account key', 'Nhiều dịch vụ + thao tác account', 'Hạn chế dùng — quyền rộng'],
                    ],
                }, body: [
                    'User delegation SAS ký bằng key lấy từ Entra (có hạn tối đa 7 ngày) — thu hồi được cả delegation key lẫn revoke SAS. Không cần lộ account key khi tạo.',
                ]
            },
            {
                h: 'Stored access policy — công tắc thu hồi', body: [
                    'Vấn đề: service SAS đã phát ra KHÔNG sửa/thu hồi được từng cái (token tự chứa chữ ký) — chỉ còn cách đổi account key (ảnh hưởng tất cả).',
                    'Giải pháp: <strong>stored access policy</strong> định nghĩa trên container/share/queue/table (quyền + thời hạn). SAS tạo THAM CHIẾU policy (không tự chứa quyền). Muốn thu hồi hàng loạt: xoá/sửa policy → mọi SAS tham chiếu chết ngay.',
                    'Chỉ service SAS hỗ trợ stored policy; user delegation & account SAS thì không. Tối đa 5 policy mỗi container.',
                ]
            },
        ],
        commands: [
            { label: 'Tạo service SAS cho blob (quyền đọc, 2 giờ)', code: 'az storage blob generate-sas --account-name stcontoso2026 \\\n  --container-name bao-cao --name q4.pdf \\\n  --permissions r --expiry 2026-11-30T12:00Z --https-only \\\n  --account-key <key>' },
            { label: 'Tạo stored access policy', code: 'az storage container policy create --account-name stcontoso2026 \\\n  --container-name bao-cao --name doi-tac-read \\\n  --permissions r --expiry 2026-12-31T00:00Z' },
            { label: 'SAS tham chiếu policy (thu hồi được)', code: 'az storage blob generate-sas --account-name stcontoso2026 \\\n  -c bao-cao -n q4.pdf --policy-name doi-tac-read' },
            { label: 'Thu hồi: xoá policy', code: 'az storage container policy delete --account-name stcontoso2026 \\\n  -c bao-cao --name doi-tac-read' },
        ],
        examTips: [
            'An toàn nhất: user delegation SAS (ký bằng Entra, chỉ blob).',
            'Muốn thu hồi SAS đã phát → phải dùng service SAS + stored access policy.',
            'SAS không tham chiếu policy: chỉ còn cách xoay account key để vô hiệu.',
            'Đối tác ngoài cần đọc 1 file 2 giờ → service/user delegation SAS quyền r + expiry.',
            'Tối đa 5 stored policy mỗi container.',
        ],
        lab: {
            title: 'Phát & thu hồi SAS', steps: [
                'Tạo SAS đọc 1 blob, mở URL ẩn danh → đọc được.',
                'Đợi hết hạn (đặt 5 phút) → URL chết.',
                'Tạo stored policy + SAS tham chiếu → phát URL.',
                'Xoá policy → URL chết ngay dù chưa hết hạn.',
                'So sánh: SAS thường không policy — thử "thu hồi" mà không đổi key → không được.',
            ]
        },
        links: [
            { label: 'SAS overview', url: 'https://learn.microsoft.com/azure/storage/common/storage-sas-overview' },
            { label: 'Stored access policy', url: 'https://learn.microsoft.com/rest/api/storageservices/define-stored-access-policy' },
            { label: 'User delegation SAS', url: 'https://learn.microsoft.com/rest/api/storageservices/create-user-delegation-sas' },
        ],
    },
    {
        day: 20, phase: 2, type: 'lesson',
        title: 'Azure Files: file share & identity-based access',
        summary: 'File server trên cloud: mount ổ mạng SMB từ Windows/Linux/on-prem. Phân quyền 2 lớp: share-level và NTFS-like theo danh tính.',
        goals: [
            'Tạo file share, mount bằng SMB từ máy thật',
            'Hiểu 3 nguồn danh tính: AD DS, Entra DS, Entra ID (Kerberos)',
            'Phân biệt share permission (RBAC) và directory/file permission',
        ],
        sections: [
            {
                h: 'Azure Files là gì?', body: [
                    'File share managed trên cloud, truy cập qua <strong>SMB 3.x</strong> (Windows/Linux/macOS), <strong>NFS 4.1</strong> (premium, Linux), REST. Thay thế file server công ty: lift-and-shift app cần ổ mạng mà không sửa code.',
                    'Mount như ổ mạng: <code>\\\\stcontoso2026.file.core.windows.net\\ten-share</code>. Username = tên storage account, password = access key (kiểu mount đơn giản nhất).',
                    '<strong>Azure File Sync</strong>: đồng bộ share về Windows Server on-prem làm cache (cloud tiering — file ít dùng đẩy lên cloud, giữ placeholder). Khác AzCopy (copy một lần).',
                ]
            },
            {
                h: 'Identity-based authentication', table: {
                    head: ['Nguồn danh tính', 'Kịch bản', 'Ghi chú'],
                    rows: [
                        ['Storage account key', 'Mount nhanh, máy ngoài', 'Toàn quyền share — không phân quyền per-user'],
                        ['AD DS (on-prem sync)', 'Máy domain-joined công ty', 'Kerberos qua Entra Connect sync'],
                        ['Microsoft Entra Domain Services', 'Máy join Entra DS managed domain', 'Cho app legacy cần domain mà không dựng DC'],
                        ['Entra ID Kerberos', 'Máy Entra-joined / hybrid cloud-only', 'Mới — không cần domain controller'],
                    ],
                }
            },
            {
                h: 'Hai lớp phân quyền', body: [
                    '<strong>Share-level</strong> (như RBAC trên share): role Storage File Data SMB Share Reader / Contributor / Elevated Contributor gán cho danh tính → cửa vào share.',
                    '<strong>Directory/file-level</strong> (NTFS-like ACL): quyền chi tiết từng thư mục/file, áp dụng SAU khi qua cửa share. Giống Windows file server: share permission + NTFS permission, cái nghiêm hơn thắng.',
                    'Ví dụ: An có share Contributor (qua cửa) nhưng ACL thư mục KeToan chỉ cho đọc → An chỉ đọc thư mục đó.',
                ]
            },
        ],
        commands: [
            { label: 'Tạo file share', code: 'az storage share create --account-name stcontoso2026 --name phong-van-thu --quota 100' },
            { label: 'Mount từ Windows (key)', code: 'net use Z: \\\\stcontoso2026.file.core.windows.net\\phong-van-thu \\\n  /user:Azure\\stcontoso2026 <access-key>' },
            { label: 'Mount từ Linux', code: 'sudo mount -t cifs //stcontoso2026.file.core.windows.net/phong-van-thu /mnt/share \\\n  -o username=stcontoso2026,password=<key>,vers=3.0' },
            { label: 'Bật AD DS auth', code: 'az storage account files-identity-based-authentication ... # portal: File share → Access control' },
        ],
        examTips: [
            'App legacy cần ổ mạng lift-and-shift → Azure Files (không phải Blob).',
            'Đồng bộ về Windows Server + cloud tiering → Azure File Sync.',
            'Phân quyền per-user cần identity-based (AD DS/Entra DS/Entra Kerberos) — key thì ai cũng full quyền.',
            '2 lớp quyền: share-level (RBAC role) rồi tới file-level (ACL) — như NTFS.',
            'SMB port 445 hay bị ISP chặn — mount từ nhà có thể fail, cần VPN/ExpressRoute.',
        ],
        lab: {
            title: 'Dựng ổ mạng phòng văn thư', steps: [
                'Tạo share phong-van-thu quota 100GB.',
                'Mount từ máy bạn bằng key (net use / mount).',
                'Copy vài file, xem trong portal Storage browser.',
                '(Nếu có môi trường domain) bật AD auth, gán share role cho user, đặt ACL thư mục con.',
                'Thử mount từ mạng khác nếu port 445 bị chặn — ghi lại lỗi để nhớ.',
            ]
        },
        links: [
            { label: 'Azure Files overview', url: 'https://learn.microsoft.com/azure/storage/files/storage-files-introduction' },
            { label: 'Identity-based auth', url: 'https://learn.microsoft.com/azure/storage/files/storage-files-active-directory-overview' },
            { label: 'Azure File Sync', url: 'https://learn.microsoft.com/azure/storage/file-sync/file-sync-introduction' },
        ],
    },
    {
        day: 21, phase: 2, type: 'lesson',
        title: 'Blob storage: container, access level & blob types',
        summary: 'Object storage cho ảnh/video/backup/data lake. Hiểu 3 mức public access và 3 loại blob với use-case riêng.',
        goals: [
            'Tạo container, đặt access level đúng (private mặc định)',
            'Phân biệt block / append / page blob và use-case',
            'Upload/download bằng portal, CLI, Storage browser',
        ],
        sections: [
            {
                h: 'Cấu trúc phân cấp', body: [
                    'Account → <strong>container</strong> (như thư mục gốc) → blob (có thể có "thư mục ảo" bằng dấu / trong tên — thực chất flat namespace). Data lake gen2 bật hierarchical namespace thì có thư mục thật.',
                ], table: {
                    head: ['Access level', 'Ai đọc được ẩn danh'],
                    rows: [
                        ['Private (mặc định)', 'Không ai — cần key/SAS/Entra'],
                        ['Container', 'Liệt kê mọi blob + đọc mọi blob trong container'],
                        ['Blob', 'Đọc blob nếu biết URL — không liệt kê được'],
                    ],
                }, body: [
                    'Account có công tắc <strong>"Allow Blob public access"</strong> — tắt ở account thì mọi container thành private bất kể setting riêng. Best practice: tắt trừ khi thật sự host tài sản public.',
                ]
            },
            {
                h: 'Ba loại blob', table: {
                    head: ['Loại', 'Đặc tính', 'Use-case'],
                    rows: [
                        ['Block blob', 'Chia block upload song song, tối đa ~190.7 TiB', 'Ảnh, video, backup, tài liệu — 90% trường hợp'],
                        ['Append blob', 'Chỉ thêm block vào cuối, không sửa/xoá block cũ', 'Log file ghi nối tiếp'],
                        ['Page blob', 'Đọc/ghi random theo trang 512 byte, tối đa 8 TiB', 'Disk VM (VHD) — nền của managed disk'],
                    ],
                }
            },
            {
                h: 'Upload & công cụ', body: [
                    'Portal: Storage browser upload từng file. CLI/SDK: script hàng loạt. AzCopy: copy nhanh đa luồng (ngày 25). Data lake: tích hợp analytics (Spark, Synapse).',
                    'Static website hosting: bật tính năng → container $web phục vụ HTML/JS trực tiếp từ blob endpoint — host web tĩnh rẻ tiền.',
                ]
            },
        ],
        commands: [
            { label: 'Tạo container private', code: 'az storage container create --account-name stcontoso2026 --name tai-lieu \\\n  --auth-mode login' },
            { label: 'Upload blob', code: 'az storage blob upload --account-name stcontoso2026 -c tai-lieu \\\n  -n bao-cao/q4.pdf --file q4.pdf --auth-mode login' },
            { label: 'Upload cả thư mục', code: 'az storage blob upload-batch --account-name stcontoso2026 \\\n  -d tai-lieu -s ./thu-muc-local --auth-mode login' },
            { label: 'Liệt kê & download', code: 'az storage blob list --account-name stcontoso2026 -c tai-lieu -o table\naz storage blob download --account-name stcontoso2026 -c tai-lieu -n q4.pdf -f q4.pdf' },
        ],
        examTips: [
            'Log ghi nối tiếp → append blob. Disk VM → page blob. Còn lại → block blob.',
            'Anonymous đọc từng file biết URL nhưng không liệt kê → access level Blob (không phải Container).',
            'Tắt "Allow Blob public access" ở account → override mọi container.',
            'Thư mục trong blob thường là ảo (prefix tên) — trừ data lake gen2.',
        ],
        lab: {
            title: 'Container & access level', steps: [
                'Tạo container private, upload ảnh, thử mở URL ẩn danh → 404/403.',
                'Đổi access level Blob → mở URL ảnh ẩn danh được; thử liệt kê → không được.',
                'Đổi Container → liệt kê được qua REST ?comp=list.',
                'Tắt Allow Blob public access ở account → mọi URL ẩn danh chết.',
                'Bật static website, upload index.html vào $web, mở endpoint web.',
            ]
        },
        links: [
            { label: 'Blob overview', url: 'https://learn.microsoft.com/azure/storage/blobs/storage-blobs-introduction' },
            { label: 'Anonymous access', url: 'https://learn.microsoft.com/azure/storage/blobs/anonymous-read-access-configure' },
            { label: 'Static website', url: 'https://learn.microsoft.com/azure/storage/blobs/storage-blob-static-website' },
        ],
    },
    {
        day: 22, phase: 2, type: 'lesson',
        title: 'Storage tiers & lifecycle management',
        summary: 'Hot/Cool/Cold/Archive — càng lạnh càng rẻ tiền lưu nhưng đắt/tốn thời gian khi đọc. Lifecycle rule tự chuyển tier theo tuổi.',
        goals: [
            'So sánh 4 tier: chi phí lưu, chi phí truy cập, thời gian lấy dữ liệu',
            'Hiểu rehydrate từ archive (giờ) và early deletion penalty',
            'Viết lifecycle rule tự động chuyển tier / xoá',
        ],
        sections: [
            {
                h: 'Bốn access tier', table: {
                    head: ['Tier', 'Tiền lưu', 'Tiền đọc', 'Truy cập', 'Hợp với'],
                    rows: [
                        ['Hot', 'Cao nhất', 'Thấp nhất', 'Tức thì', 'Dùng hằng ngày'],
                        ['Cool', 'Thấp hơn', 'Cao hơn', 'Tức thì', 'Ít đụng, giữ ≥ 30 ngày'],
                        ['Cold', 'Thấp nữa', 'Cao nữa', 'Tức thì', 'Hiếm đụng, giữ ≥ 90 ngày'],
                        ['Archive', 'Rẻ nhất', 'Đắt nhất + thời gian', 'OFFLINE — rehydrate 1–15 giờ', 'Backup pháp lý, giữ ≥ 180 ngày'],
                    ],
                }, body: [
                    '<strong>Archive là offline</strong>: blob không đọc được ngay. Muốn đọc: <strong>rehydrate</strong> (copy lên hot/cool) — standard priority tới 15 giờ, high priority < 1 giờ (blob < 10GB, đắt hơn).',
                    '<strong>Early deletion penalty</strong>: cool 30 ngày, cold 90 ngày, archive 180 ngày — xoá/chuyển tier trước hạn bị tính phí phần còn thiếu. Chuyển blob mới upload vào cool rồi xoá ngày 5 → trả tiền đủ 30 ngày.',
                    'Tier đặt ở cấp account (default cho blob mới) hoặc từng blob. Archive chỉ ở blob-level, không phải account default.',
                ]
            },
            {
                h: 'Lifecycle management — rule tự động', body: [
                    'Rule JSON chạy 1 lần/ngày trên account: điều kiện (tuổi từ lúc sửa, prefix, loại blob) → hành động (tierToCool, tierToCold, tierToArchive, delete).',
                    'Ví dụ kinh điển: log sau 30 ngày → cool, 90 ngày → cold, 365 ngày → archive, 2555 ngày (7 năm) → xoá. Tiết kiệm tự động không cần người nhớ.',
                    'Rule áp dụng theo daysAfterModificationGreaterThan (last modified) hoặc daysAfterCreationGreaterThan. Snapshot/version có điều kiện riêng.',
                ]
            },
        ],
        commands: [
            { label: 'Đổi tier 1 blob', code: 'az storage blob set-tier --account-name stcontoso2026 \\\n  -c tai-lieu -n log-cu.txt --tier Cool' },
            { label: 'Rehydrate từ archive', code: 'az storage blob set-tier --account-name stcontoso2026 \\\n  -c tai-lieu -n backup-2020.zip --tier Hot --rehydrate-priority High' },
            { label: 'Lifecycle rule JSON', code: '{\n  "rules": [{\n    "name": "log-lifecycle", "type": "Lifecycle",\n    "definition": {\n      "filters": { "blobTypes": ["blockBlob"], "prefixMatch": ["logs/"] },\n      "actions": { "baseBlob": {\n        "tierToCool": { "daysAfterModificationGreaterThan": 30 },\n        "tierToArchive": { "daysAfterModificationGreaterThan": 365 },\n        "delete": { "daysAfterModificationGreaterThan": 2555 }\n      }}\n    }\n  }]\n}' },
            { label: 'Áp rule', code: 'az storage account management-policy create \\\n  --account-name stcontoso2026 -g rg-demo --policy @rule.json' },
        ],
        examTips: [
            'Archive đọc ngay KHÔNG được — phải rehydrate (standard tới 15h).',
            'Cool tối thiểu 30 ngày, cold 90, archive 180 — early deletion penalty.',
            'Dữ liệu truy cập vài lần/năm nhưng cần giữ 7 năm → archive + lifecycle.',
            'Lifecycle rule chạy mỗi ngày một lần — không tức thì.',
            'High priority rehydrate chỉ cho blob < 10GB và đắt hơn.',
        ],
        lab: {
            title: 'Vòng đời blob log', steps: [
                'Upload vài blob vào logs/.',
                'Đặt lifecycle: 30 ngày → cool, 365 → archive, 2555 → delete (prefix logs/).',
                'Set tay 1 blob sang Archive → thử download → lỗi offline.',
                'Rehydrate High priority → chờ, đọc lại được.',
                'Tính tay: blob 100GB archive vs hot — chênh bao nhiêu/tháng (bảng giá).',
            ]
        },
        links: [
            { label: 'Access tiers', url: 'https://learn.microsoft.com/azure/storage/blobs/access-tiers-overview' },
            { label: 'Lifecycle management', url: 'https://learn.microsoft.com/azure/storage/blobs/lifecycle-management-overview' },
            { label: 'Rehydrate', url: 'https://learn.microsoft.com/azure/storage/blobs/archive-rehydrate-overview' },
        ],
    },
    {
        day: 23, phase: 2, type: 'lesson',
        title: 'Bảo vệ dữ liệu: soft delete, versioning & snapshot',
        summary: 'Ba cơ chế chống mất dữ liệu với hành vi khác nhau — khôi phục xoá nhầm, quay về bản cũ, chụp trạng thái tức thời.',
        goals: [
            'Phân biệt soft delete / versioning / snapshot chính xác',
            'Bật & khôi phục blob bị xoá bằng soft delete',
            'Hiểu immutability policy (WORM) cho dữ liệu pháp lý',
        ],
        sections: [
            {
                h: 'Ba cơ chế — ba câu hỏi khác nhau', table: {
                    head: ['Cơ chế', 'Trả lời câu hỏi', 'Hành vi'],
                    rows: [
                        ['Soft delete', '"Lỡ XOÁ nhầm thì sao?"', 'Xoá → giữ bản ẩn N ngày (1–365) → undelete được'],
                        ['Blob versioning', '"Lỡ GHI ĐÈ bản tốt thì sao?"', 'Mỗi lần ghi tự lưu version cũ; restore version bất kỳ'],
                        ['Snapshot', '"Chụp trạng thái lúc này để đối chiếu"', 'Bản read-only chụp THỦ CÔNG tại thời điểm bạn bấm'],
                    ],
                }, body: [
                    'Soft delete có cho cả blob, container, VÀ file share (riêng biệt bật từng cái). Versioning chỉ blob. Snapshot có cả blob và file share.',
                    'Kết hợp chuẩn production: soft delete (7–30 ngày) + versioning cho dữ liệu quan trọng + point-in-time restore (dựa trên versioning, khôi phục cả container về thời điểm).',
                ]
            },
            {
                h: 'Khôi phục thực tế', body: [
                    'Xoá blob khi bật soft delete → blob ẩn, hiện khi toggle "Show deleted blobs" → Undelete. Hết hạn retention → mất vĩnh viễn.',
                    'Ghi đè blob khi bật versioning → version cũ thành previous version → Promote version cũ lên current. Tốn tiền lưu mọi version — kết hợp lifecycle xoá version cũ.',
                ]
            },
            {
                h: 'Immutability (WORM) — khoá pháp lý', body: [
                    '<strong>Immutability policy</strong> trên container version-level: trong thời hạn retention, KHÔNG ai sửa/xoá được blob (kể cả admin) — Write Once Read Many. Hai chế độ: locked (không gỡ được) và unlocked (test trước khi khoá).',
                    'Legal hold: giữ vô thời hạn đến khi gỡ hold. Dùng cho dữ liệu chứng khoán, y tế, hồ sơ pháp lý — đề có thể hỏi tình huống "không ai được xoá trong 7 năm".',
                ]
            },
        ],
        commands: [
            { label: 'Bật soft delete blob 7 ngày', code: 'az storage blob service-properties delete-policy update \\\n  --account-name stcontoso2026 --enable true --days-retained 7' },
            { label: 'Bật versioning', code: 'az storage account blob-service-properties update \\\n  --account-name stcontoso2026 -g rg-demo --enable-versioning true' },
            { label: 'Liệt kê & undelete blob xoá', code: 'az storage blob list --account-name stcontoso2026 -c tai-lieu --include d -o table\naz storage blob undelete --account-name stcontoso2026 -c tai-lieu -n q4.pdf' },
            { label: 'Tạo snapshot', code: 'az storage blob snapshot --account-name stcontoso2026 -c tai-lieu -n q4.pdf' },
        ],
        examTips: [
            'Xoá nhầm → soft delete. Ghi đè nhầm → versioning. Chụp chủ động → snapshot.',
            'Soft delete bật riêng cho blob / container / file share.',
            'Versioning tự động mỗi lần ghi; snapshot thủ công từng lần bấm.',
            'Không ai được xoá 7 năm kể cả admin → immutability policy locked.',
            'Point-in-time restore cần versioning + soft delete + change feed bật sẵn.',
        ],
        lab: {
            title: 'Xoá nhầm & cứu lại', steps: [
                'Bật soft delete 7 ngày + versioning.',
                'Upload q4.pdf, sửa nội dung upload đè 2 lần → xem 3 versions.',
                'Xoá blob → show deleted → undelete.',
                'Promote version đầu tiên lên current.',
                'Tạo snapshot, sửa blob gốc, đọc snapshot → nội dung cũ còn nguyên.',
            ]
        },
        links: [
            { label: 'Soft delete blobs', url: 'https://learn.microsoft.com/azure/storage/blobs/soft-delete-blob-overview' },
            { label: 'Blob versioning', url: 'https://learn.microsoft.com/azure/storage/blobs/versioning-overview' },
            { label: 'Immutability', url: 'https://learn.microsoft.com/azure/storage/blobs/immutable-storage-overview' },
        ],
    },
    {
        day: 24, phase: 2, type: 'lesson',
        title: 'Object replication & encryption',
        summary: 'Copy blob bất đồng bộ giữa 2 account theo rule (khác redundancy!), và mã hoá dữ liệu: mặc định MMK, nâng cao CMK trong Key Vault.',
        goals: [
            'Phân biệt object replication vs geo-redundancy',
            'Cấu hình replication policy giữa source/destination',
            'Hiểu encryption at rest mặc định, CMK, customer-provided key',
        ],
        sections: [
            {
                h: 'Object replication — copy theo rule của BẠN', body: [
                    'Khác GRS (copy toàn account sang region pair cố định), <strong>object replication</strong> copy blob bất đồng bộ giữa 2 account BẤT KỲ region nào, theo rule lọc container/prefix.',
                    'Use-case: đưa dữ liệu gần người dùng chi nhánh, gom log nhiều account về account phân tích, tách bản sao cho môi trường test.',
                    'Yêu cầu: bật versioning + change feed trên CẢ source lẫn destination; cả 2 account block blob; không hỗ trợ archive trực tiếp. Replication là async — có độ trễ, theo dõi bằng metric.',
                ]
            },
            {
                h: 'Encryption at rest — luôn bật', body: [
                    'Mọi dữ liệu storage <strong>mã hoá mặc định</strong> bằng SSE (Storage Service Encryption) với AES-256, không tắt được. Mặc định khoá do Microsoft quản lý (<strong>MMK</strong> — platform-managed key).',
                    '<strong>CMK (customer-managed key)</strong>: bạn giữ khoá trong Azure Key Vault → kiểm soát xoay vòng, thu hồi (thu hồi khoá = dữ liệu không đọc được). Cần bật soft delete + purge protection trên Key Vault. Có thể bật infrastructure encryption (lớp mã hoá thứ 2).',
                    '<strong>Customer-provided key (CPK)</strong>: client gửi khoá theo từng request (Blob API) — khác CMK ở chỗ khoá không lưu trong Azure.',
                    'Encryption in transit: HTTPS mặc định; SMB 3.x mã hoá cho Azure Files. "Secure transfer required" bắt buộc HTTPS.',
                ]
            },
        ],
        commands: [
            { label: 'Bật versioning + change feed (điều kiện replication)', code: 'az storage account blob-service-properties update \\\n  --account-name stnguon -g rg-demo --enable-versioning true --enable-change-feed true' },
            { label: 'Xem encryption settings', code: 'az storage account show --name stcontoso2026 -g rg-demo \\\n  --query encryption' },
            { label: 'Dùng CMK từ Key Vault', code: 'az storage account update --name stcontoso2026 -g rg-demo \\\n  --encryption-key-source Microsoft.Keyvault \\\n  --encryption-key-vault <vault-uri> --encryption-key-name khoa-st \\\n  --encryption-key-version <version>' },
        ],
        examTips: [
            'Copy sang region TỰ CHỌN theo container/prefix → object replication (GRS chỉ region pair).',
            'Object replication cần versioning + change feed cả 2 đầu.',
            'Mã hoá at rest luôn bật, không tắt được — câu hỏi "tắt encryption" là bẫy.',
            'CMK nằm trong Key Vault; thu hồi khoá = chặn đọc dữ liệu.',
            'CMK yêu cầu Key Vault bật soft delete + purge protection.',
        ],
        lab: {
            title: 'Replication 2 account', steps: [
                'Tạo stnguon (SEA) và stdich (Japan East), bật versioning + change feed cả hai.',
                'Tạo replication policy: container bao-cao → container bao-cao-copy.',
                'Upload blob nguồn, chờ vài phút, kiểm tra đích.',
                'Xem encryption mặc định của account; (nếu có Key Vault) chuyển sang CMK.',
            ]
        },
        links: [
            { label: 'Object replication', url: 'https://learn.microsoft.com/azure/storage/blobs/object-replication-overview' },
            { label: 'Encryption at rest', url: 'https://learn.microsoft.com/azure/storage/common/storage-service-encryption' },
            { label: 'CMK', url: 'https://learn.microsoft.com/azure/storage/common/customer-managed-keys-overview' },
        ],
    },
    {
        day: 25, phase: 2, type: 'lesson',
        title: 'Công cụ: Storage Explorer & AzCopy',
        summary: 'Storage Explorer — GUI đa năng; AzCopy — vua copy hàng loạt đa luồng. Biết lệnh copy/sync và cách xác thực.',
        goals: [
            'Dùng Storage Explorer quản lý blob/file/queue/table',
            'Viết lệnh AzCopy copy & sync với SAS/Entra',
            'Hiểu khác biệt copy vs sync, và resume job',
        ],
        sections: [
            {
                h: 'Azure Storage Explorer', body: [
                    'App desktop miễn phí (Windows/macOS/Linux), kết nối bằng Entra ID, SAS, key hoặc emulator local. Quản lý cả 4 dịch vụ, upload/download kéo thả, sửa ACL, xem snapshot/version.',
                    'Portal cũng có Storage browser tích hợp — tiện nhưng chậm với hàng nghìn file; Explorer hợp làm việc nặng.',
                ]
            },
            {
                h: 'AzCopy — copy công nghiệp', body: [
                    'CLI đa luồng tối ưu băng thông: local ↔ blob, local ↔ files, blob ↔ blob (server-side, không qua máy bạn), blob ↔ account khác.',
                    '<strong>copy</strong>: chép nguồn → đích, mặc định bỏ qua file đã tồn tại giống nhau? KHÔNG — copy chép tất cả trừ khi dùng --overwrite=false. <strong>sync</strong>: làm đích GIỐNG nguồn (so sánh last-modified, chỉ chép chênh lệch; --delete-destination để xoá thừa).',
                    'Xác thực: SAS gắn URL, hoặc azcopy login (Entra ID) cho blob. Job lớn có thể resume: azcopy jobs resume <job-id>.',
                ]
            },
            {
                h: 'Import/Export quy mô lớn', body: [
                    'Hàng TB qua mạng chậm? <strong>Azure Data Box</strong>: Microsoft gửi thiết bị vật lý, bạn đổ dữ liệu, gửi lại — data vào storage không tốn băng thông internet.',
                ]
            },
        ],
        commands: [
            { label: 'Upload cả thư mục lên blob', code: 'azcopy copy "C:\\du-lieu" "https://stcontoso2026.blob.core.windows.net/tai-lieu?<SAS>" --recursive' },
            { label: 'Copy blob giữa 2 account (server-side)', code: 'azcopy copy "https://stnguon.blob.core.windows.net/bao-cao?<SAS1>" \\\n  "https://stdich.blob.core.windows.net/bao-cao?<SAS2>" --recursive' },
            { label: 'Sync (đích giống nguồn)', code: 'azcopy sync "C:\\du-lieu" "https://stcontoso2026.blob.core.windows.net/tai-lieu?<SAS>" \\\n  --delete-destination true' },
            { label: 'Login Entra & resume job', code: 'azcopy login\nazcopy jobs list\nazcopy jobs resume <job-id>' },
        ],
        examTips: [
            'Làm đích giống hệt nguồn (xoá cả file thừa) → azcopy sync --delete-destination.',
            'Copy blob → blob là server-side — không tải về máy trung gian.',
            'AzCopy hỗ trợ cả Blob lẫn Files; Azure File Sync là chuyện khác (cache liên tục).',
            'Data TB qua mạng chậm → Data Box, không phải AzCopy.',
            'AzCopy auth blob bằng Entra hoặc SAS; Files chỉ SAS (không Entra).',
        ],
        lab: {
            title: 'Copy & sync thực chiến', steps: [
                'Cài AzCopy, tạo thư mục local 20 file.',
                'azcopy copy lên container với SAS.',
                'Sửa 2 file, thêm 1, xoá 1 ở local → azcopy sync → đích giống hệt.',
                'Copy container sang account thứ hai bằng 2 SAS.',
                'Mở Storage Explorer, duyệt cả 2 account bằng Entra login.',
            ]
        },
        links: [
            { label: 'AzCopy docs', url: 'https://learn.microsoft.com/azure/storage/common/storage-use-azcopy-v10' },
            { label: 'Sync bằng AzCopy', url: 'https://learn.microsoft.com/azure/storage/common/storage-use-azcopy-synchronize' },
            { label: 'Storage Explorer', url: 'https://learn.microsoft.com/azure/vs-azure-tools-storage-manage-with-storage-explorer' },
        ],
    },
    {
        day: 26, phase: 2, type: 'quiz',
        title: '🔁 Quiz: Ôn Storage (ngày 17–25)',
        summary: '5 câu redundancy, SAS, tier, bảo vệ dữ liệu và AzCopy — những câu thiết kế hay gặp.',
        goals: ['Củng cố ngày 17–25', 'Nhớ các con số: 30/90/180 ngày, 15 giờ rehydrate, 5 policy'],
        sections: [],
        quiz: [
            {
                q: 'Dữ liệu phải sống sót khi cháy cả 1 datacenter, VÀ đọc được bản sao ở region khác mọi lúc. Chọn redundancy?',
                opts: ['ZRS', 'GRS', 'RA-GZRS'],
                ok: 2, why: 'GZRS: ZRS region chính (chịu cháy DC) + copy region pair. RA- cho đọc secondary mọi lúc. GRS thường không đọc được secondary khi chưa failover.'
            },
            {
                q: 'Đã phát 50 service SAS cho đối tác, giờ muốn thu hồi TẤT CẢ ngay. Cách đúng?',
                opts: ['Đợi hết hạn từng token', 'SAS được tạo tham chiếu stored access policy → xoá policy', 'Xoá container'],
                ok: 1, why: 'SAS tham chiếu stored policy chết ngay khi policy bị xoá/sửa. SAS tự chứa chữ ký thì chỉ còn cách xoay account key.'
            },
            {
                q: 'Blob archive cần đọc GẤP trong 30 phút (file 2GB). Làm gì?',
                opts: ['Đọc trực tiếp — archive vẫn online', 'Rehydrate High priority (< 1 giờ cho blob < 10GB)', 'Đổi tier account sang Hot'],
                ok: 1, why: 'Archive offline. High priority rehydrate < 1h cho blob < 10GB (đắt hơn). Standard tới 15h. Đổi tier account không kéo blob archive lên.'
            },
            {
                q: 'User ghi đè file quan trọng bằng bản sai. Cơ chế nào cứu bản cũ TỰ ĐỘNG?',
                opts: ['Soft delete', 'Blob versioning', 'Snapshot'],
                ok: 1, why: 'Versioning tự lưu bản cũ mỗi lần ghi. Soft delete chỉ cứu khi XOÁ. Snapshot phải chụp tay trước đó.'
            },
            {
                q: 'Làm container đích giống hệt thư mục nguồn, kể cả xoá file thừa ở đích. Lệnh nào?',
                opts: ['azcopy copy --recursive', 'azcopy sync --delete-destination true', 'az storage blob upload-batch'],
                ok: 1, why: 'sync so sánh và làm đích giống nguồn; --delete-destination xoá file đích không còn ở nguồn. copy chỉ chép thêm.'
            },
        ],
        commands: [], examTips: [], links: [],
    },
    {
        day: 27, phase: 2, type: 'lab',
        title: 'Lab tổng hợp Storage: giải pháp cho công ty Contoso',
        summary: 'Kịch bản: phòng văn thư cần ổ mạng, app cần blob backup, đối tác cần đọc báo cáo có thời hạn, dữ liệu 7 năm không ai được xoá.',
        goals: ['Ghép Files + Blob + SAS + lifecycle + immutability thành giải pháp', 'Tự kiểm chứng từng yêu cầu bằng thao tác thật'],
        sections: [
            {
                h: 'Yêu cầu & bản đồ giải pháp', table: {
                    head: ['Yêu cầu', 'Giải pháp', 'Ngày học'],
                    rows: [
                        ['Ổ mạng cho phòng văn thư, phân quyền per-user', 'Azure Files + AD/Entra auth + share role + ACL', '20'],
                        ['Backup app hằng đêm, rẻ dần theo tuổi', 'Block blob + lifecycle 30→cool, 365→archive', '21–22'],
                        ['Chống xoá nhầm backup', 'Soft delete 30 ngày + versioning', '23'],
                        ['Đối tác đọc báo cáo 7 ngày', 'Service SAS quyền r + stored policy (thu hồi được)', '19'],
                        ['Hồ sơ pháp lý 7 năm không ai xoá được', 'Immutability policy locked 2555 ngày', '23'],
                        ['Chỉ máy trong VNet app đụng được storage', 'Firewall Deny + service endpoint', '18'],
                        ['Copy backup sang account Japan cho DR', 'Object replication (hoặc GRS nếu chỉ cần region pair)', '17, 24'],
                    ],
                }
            },
            {
                h: 'Checklist tự kiểm', body: [
                    '☐ Mount được share, user A đọc được thư mục A nhưng không ghi thư mục B?',
                    '☐ Lifecycle rule hiện đúng trong portal, blob logs/ bị áp?',
                    '☐ Xoá blob → undelete được trong 30 ngày?',
                    '☐ SAS đối tác chết ngay khi xoá stored policy?',
                    '☐ Thử xoá blob trong container immutability locked → bị chặn kể cả Owner?',
                    '☐ Máy ngoài VNet bị firewall từ chối?',
                ]
            },
        ],
        commands: [],
        examTips: [
            'Case study storage thường xoay quanh: chọn redundancy + tier + cách share quyền — luyện đọc yêu cầu ra quyết định.',
            'Đối tác ngoài + thời hạn → SAS; nhân viên nội bộ + lâu dài → Entra RBAC.',
        ],
        lab: {
            title: 'Dựng giải pháp end-to-end', steps: [
                'Làm lần lượt 7 yêu cầu trong bảng.',
                'Mỗi yêu cầu phải KIỂM CHỨNG bằng thao tác thật (mount, xoá thử, mở URL...).',
                'Chạy checklist — fail mục nào mở lại ngày đó.',
                'Dọn dẹp có trật tự: gỡ immutability unlocked (locked thì không gỡ được — chấp nhận giữ), xoá SAS policy, xoá RG.',
            ]
        },
        links: [
            { label: 'Storage security best practices', url: 'https://learn.microsoft.com/azure/storage/blobs/security-recommendations' },
            { label: 'AZ-104 labs chính chủ', url: 'https://github.com/MicrosoftLearning/AZ-104-MicrosoftAzureAdministrator' },
        ],
    }
);