/* LABS chi tiết — Ngày 1–16. Ghi đè lab rút gọn trong data/phase*.js */
window.LABS = window.LABS || {};

window.LABS[1] = {
    title: 'Khám phá AZ-104 & dựng phòng học',
    intro: 'Mục tiêu: hiểu bạn sắp thi cái gì và chuẩn bị môi trường để 59 ngày sau không phải dừng lại vì thiếu tài khoản. Lab này <b>không tạo tài nguyên tốn tiền</b>.',
    prereq: [
        'Một tài khoản Microsoft (Outlook/Hotmail) dùng để đăng nhập Azure.',
        'Trình duyệt Chrome/Edge, tắt ad-blocker khi vào portal.',
    ],
    tasks: [
        {
            t: 'Đọc bản đồ đề thi', time: '10 phút',
            desc: 'Mở study guide chính thức, đọc lướt mục <b>Skills measured</b>. Ghi lại 5 mảng + trọng số vào giấy/vở.',
            do: [
                'Vào link study guide ở cuối bài, cuộn tới "Skills at a glance".',
                'Chép 5 mảng + % vào sổ học của bạn — đây là danh mục mục lục cho 60 ngày.',
                'Đọc mục "Audience profile": tự kiểm tra bạn đã có nền OS/mạng/ảo hoá chưa.',
            ],
            expect: 'Bạn liệt kê được từ trí nhớ 5 mảng và mảng nào nặng nhất (Identity &amp; Governance + Compute, mỗi cái 20–25%).',
        },
        {
            t: 'Đăng ký Azure free account', time: '15 phút',
            desc: 'Nhận $200 credit trong 30 ngày + 12 tháng free-tier nhiều dịch vụ.',
            do: [
                'Vào <b>azure.microsoft.com/free</b> → Sign up with Microsoft.',
                'Cần thẻ tín dụng/ghi nợ để xác minh danh tính — <b>không tự động trừ tiền</b>, bạn phải nâng lên PAYG mới bị tính.',
                'Bật <b>Spending limit</b> (Current period = $200) — hết credit là Azure dừng, không phát sinh phí.',
            ],
            cmds: [
                { label: 'Kiểm tra spending limit bằng CLI (làm ở ngày 3)', code: 'az account list --query "[].{ten:name, state:state}" -o table' },
            ],
            expect: 'Vào <b>portal.azure.com</b> thấy dashboard, góc phải có "Free trial / $200" và spending limit đang <b>On</b>.',
            warn: 'Đây là bước dễ gây lo nhất: thẻ chỉ để xác minh. <b>Giữ Spending Limit = On</b> thì không bao giờ âm tiền.',
        },
        {
            t: 'Mở thử exam sandbox', time: '5 phút',
            desc: 'Xem trước giao diện thi thật để không bỡ ngỡ ngày thi.',
            do: [
                'Vào <b>aka.ms/examdemo</b> → chạy sandbox.',
                'Thử 1 câu drag-drop và 1 câu yes/no để quen cơ chế.',
            ],
            expect: 'Bạn biết sandbox có đồng hồ đếm, có nút "Mark for review", và cách chuyển câu.',
        },
        {
            t: 'Làm Practice Assessment lần 0', time: '20 phút',
            desc: 'Đánh giá điểm xuất phát — điểm thấp cũng bình thường.',
            do: [
                'Vào <b>aka.ms/AZ104-PA</b> (đăng nhập bằng chính tài khoản thi).',
                'Làm không cần tra cứu, ghi lại điểm + những câu đánh dấu "không chắc".',
            ],
            expect: 'Có một con số baseline (vd 45%) và danh sách chủ đề yếu → dùng đối chiếu ở ngày 59.',
        },
    ],
    checklist: [
        'Kể được 5 mảng kiến thức + trọng số mà không nhìn tài liệu.',
        'Tài khoản Azure đã vào được portal, thấy credit $200.',
        'Spending Limit đang = On.',
        'Đã chạy exam sandbox và Practice Assessment.',
    ],
    cleanup: [
        'Lab ngày 1 không tạo tài nguyên Azure nào — không cần dọn.',
        'Ghi lại baseline Practice Assessment vào sổ, cất link sandbox.',
    ],
};

window.LABS[2] = {
    title: 'Nhìn thấy region, AZ và mô hình dịch vụ',
    intro: 'Mục tiêu: biến khái niệm IaaS/PaaS/SaaS và region/AZ từ lý thuyết thành thứ bạn <b>thấy bằng mắt</b> trong portal.',
    prereq: ['Hoàn thành lab ngày 1 (có tài khoản Azure + credit).'],
    tasks: [
        {
            t: 'Liệt kê region Azure', time: '5 phút',
            desc: 'Xem Azure có bao nhiêu region và cặp region-pair.',
            do: [
                'Mở portal → ô tìm kiếm gõ <b>Cloud Shell</b> → chọn <b>Bash</b> (lần đầu nó hỏi tạo storage để lưu $HOME → bấm Create storage).',
                'Chạy lệnh liệt kê region.',
            ],
            cmds: [
                { label: 'Đếm region', code: 'az account list-locations --query "length(@)"' },
                { label: 'Tên + display name', code: 'az account list-locations \\\n  --query "[].{ten:name, hienThi:displayName}" -o table | head -20' },
            ],
            expect: 'Ra con số >60 region. Tìm thấy <code>southeastasia</code> (Singapore) và <code>eastasia</code> (Hong Kong) — chúng là region pair.',
        },
        {
            t: 'Xem region nào hỗ trợ Availability Zone', time: '5 phút',
            desc: 'Không phải region nào cũng có AZ — quan trọng khi chọn.',
            do: [
                'Vào <b>learn.microsoft.com/azure/reliability/regions-list</b>.',
                'Tìm cột "Availability Zones" — ghi lại region có AZ và region chưa có.',
            ],
            expect: 'Southeast Asia có AZ (3 zone). Một số region mới mở chưa có AZ.',
            warn: 'Nếu đề cho region KHÔNG hỗ trợ zone → bạn chỉ dùng được availability set, không chọn zone.',
        },
        {
            t: 'Cảm nhận IaaS vs PaaS qua portal', time: '10 phút',
            desc: 'Đừng bấm Create — chỉ mở blade tạo để xem Azure bắt bạn quản những gì.',
            do: [
                'Search <b>Virtual machines</b> → Create → xem có bao nhiêu thứ bạn phải chọn (image, size, disk, network, <b>chưa có app</b>) → đây là IaaS.',
                'Thoát. Search <b>App Services</b> → Create Web App → thấy chỉ cần tên + runtime + plan → đó là PaaS (Microsoft lo OS).',
                'Không bấm Create ở cả hai.',
            ],
            expect: 'VM: bạn lo OS + mọi tầng dưới. App Service: bạn chỉ lo code + runtime.',
        },
    ],
    checklist: [
        'Chạy được az account list-locations.',
        'Nói được region pair của Southeast Asia là gì (East Asia).',
        'Phân biệt IaaS/PaaS bằng số tầng bạn phải quản.',
    ],
    cleanup: [
        'Lab này chỉ xem + chạy lệnh đọc, không tạo tài nguyên → không tốn tiền, không cần dọn.',
    ],
};

window.LABS[3] = {
    title: 'Tạo resource group bằng cả 4 cách',
    intro: 'Mục tiêu: chạy được cùng một việc bằng Portal, CLI, PowerShell và Bicep. Đây là kỹ năng bạn dùng suốt 57 ngày còn lại.',
    prereq: ['Cloud Shell đã khởi tạo (làm ở ngày 2).'],
    tasks: [
        {
            t: 'Tạo RG bằng Portal', time: '5 phút',
            do: [
                'Search <b>Resource groups</b> → <b>+ Create</b>.',
                'Subscription: chọn tài khoản free của bạn. Resource group: <code>rg-portal</code>. Region: <b>Southeast Asia</b>.',
                'Review + create → Create. Chờ ~10 giây.',
            ],
            expect: 'Blade chuyển sang "Your deployment is complete", thấy rg-portal trong danh sách.',
        },
        {
            t: 'Tạo RG bằng Azure CLI', time: '5 phút',
            do: ['Mở Cloud Shell (Bash), chạy lệnh tạo, rồi liệt kê để xác nhận.'],
            cmds: [
                { label: 'Tạo + xem', code: 'az group create --name rg-cli --location southeastasia\naz group list --query "[].name" -o tsv' },
            ],
            expect: 'Lệnh trả JSON có <code>"properties": {"provisioningState": "Succeeded"}</code>. rg-cli xuất hiện trong danh sách.',
        },
        {
            t: 'Tạo RG bằng PowerShell', time: '5 phút',
            do: ['Cloud Shell → đổi dropdown sang <b>PowerShell</b> → chạy cmdlet.'],
            cmds: [
                { label: 'New-AzResourceGroup', code: 'New-AzResourceGroup -Name rg-ps -Location southeastasia\nGet-AzResourceGroup | Format-Table ResourceGroupName, Location' },
            ],
            expect: 'Output có <code>ProvisioningState : Succeeded</code>. Nhận ra cú pháp Verb-Noun khác hẳn CLI.',
        },
        {
            t: 'Tạo RG bằng Bicep', time: '12 phút',
            desc: 'Scope subscription vì resource group chưa tồn tại lúc deploy.',
            do: [
                'Về Bash, tạo file bằng nano hoặc echo.',
                'Deploy ở scope subscription.',
            ],
            cmds: [
                { label: 'Tạo file rg.bicep', code: "cat > rg.bicep <<'EOF'\nresource rg 'Microsoft.Resources/resourceGroups@2021-04-01' = {\n  name: 'rg-bicep'\n  location: 'southeastasia'\n}\nEOF" },
                { label: 'Deploy scope subscription', code: 'az deployment sub create --location southeastasia --template-file rg.bicep' },
            ],
            expect: 'Sau khi deploy, <code>az group list</code> thấy rg-bicep.',
            warn: 'Deploy RG phải dùng <code>az deployment <b>sub</b> create</code> (subscription scope), không phải <code>group create</code>.',
        },
        {
            t: 'Export RG vừa tạo thành template', time: '5 phút',
            do: [
                'Portal → rg-portal → <b>Export template</b> → Download.',
                'Hoặc CLI: <code>az group export --name rg-cli</code>.',
            ],
            expect: 'Có file JSON chứa resourceGroups — xem cấu trúc ARM template thật.',
        },
    ],
    checklist: [
        'Tạo được rg-portal, rg-cli, rg-ps, rg-bicep.',
        'Nhận ra khác biệt cú pháp CLI vs PowerShell.',
        'Hiểu vì sao deploy Bicep tạo RG phải dùng subscription scope.',
    ],
    cleanup: [
        '<code>az group delete --name rg-portal --yes --no-wait</code> (lặp cho rg-cli, rg-ps, rg-bicep).',
        'Xác nhận <code>az group list</code> không còn 4 RG trên.',
    ],
};

window.LABS[4] = {
    title: 'Tạo user, mời guest, kiểm chứng khác biệt',
    intro: 'Mục tiêu: dựng một tenant mini với 1 member + 1 guest, và <b>tận mắt</b> thấy guest dùng danh tính ngoài.',
    prereq: ['Đăng nhập Entra admin center (entra.microsoft.com) bằng tài khoản free — bạn là Global Admin của tenant mặc định.'],
    tasks: [
        {
            t: 'Xem tenant & domain mặc định', time: '3 phút',
            do: [
                'entra.microsoft.com → Overview → ghi lại <b>Tenant ID</b> và domain <code>xxx.onmicrosoft.com</code>.',
                'Properties → xem Initial domain.',
            ],
            expect: 'Bạn thấy tenant của mình có một domain onmicrosoft.com — đây chính là "ngôi nhà danh tính".',
        },
        {
            t: 'Tạo user nội bộ', time: '8 phút',
            do: [
                'Users → All users → <b>New user</b> → Create user.',
                'Account: username <code>an</code>, domain onmicrosoft.com, bỏ auto password hoặc ghi lại password tạm.',
                'Properties: <b>Usage location = Vietnam</b> (bắt buộc nếu sau này gán license), Job title = IT Admin, Department = CNTT.',
                'Review + create.',
            ],
            cmds: [
                { label: 'Hoặc tạo bằng CLI', code: 'az ad user create --display-name "Nguyen Van An" \\\n  --user-principal-name an@<tenant-domain> \\\n  --password "TamPass@123" --force-change-password-next-sign-in true \\\n  --department "CNTT" --usage-location VN' },
            ],
            expect: 'Users list thấy "Nguyen Van An", <b>User type = Member</b>, UPN dạng an@...onmicrosoft.com.',
            warn: 'Thiếu Usage location → không gán được license sau này (lỗi hay gặp).',
        },
        {
            t: 'Mời guest (B2B)', time: '8 phút',
            desc: 'Dùng một email cá nhân thứ hai của bạn (Gmail/Outlook khác) làm "đối tác".',
            do: [
                'Users → All users → <b>New guest user</b> → Invite user.',
                'Email: nhập Gmail thứ hai. Bỏ "Send invitation". Add.',
                'Mở Gmail đó, tìm mail mời, bấm link → <b>Accept</b> → đăng nhập bằng chính tài khoản Gmail.',
            ],
            expect: 'Quay lại Entra, guest xuất hiện với <b>User type = Guest</b>, UPN dạng <code>..._gmail.com#EXT#@...onmicrosoft.com</code>.',
            warn: 'Guest <b>không có mật khẩu trong tenant của bạn</b> — bạn không reset được mật khẩu của họ. Đây chính là điểm hay thi.',
        },
        {
            t: 'So sánh Member vs Guest', time: '4 phút',
            do: [
                'Cột "User type": Member vs Guest.',
                'Mở từng user → Profiles: guest không có Usage location nội bộ theo cách giống member.',
            ],
            expect: 'Viết vào sổ: khác biệt nguồn danh tính + ai quản mật khẩu.',
        },
    ],
    checklist: [
        'Có 1 Member (An) và 1 Guest trong tenant.',
        'Guest đăng nhập được bằng Gmail, không cần mật khẩu tenant bạn.',
        'An có Usage location = Vietnam.',
        'Xoá nhầm An → khôi phục từ Deleted users được.',
    ],
    cleanup: [
        'Giữ lại An và Guest — ngày 5, 6 sẽ dùng tiếp.',
        'Đừng xoá tenant/user hệ thống.',
    ],
};

window.LABS[5] = {
    title: 'Dynamic group tự hút user',
    intro: 'Mục tiêu: tạo group mà thành viên tự thêm/bớt theo thuộc tính — "đắt giá" nhất trong Entra.',
    prereq: ['Đã có user An (department = CNTT) từ ngày 4.', 'Lưu ý: dynamic membership cần Entra ID P1 — dùng <b>Entra ID P2 trial 60 ngày miễn phí</b> (portal → Entra ID → Try P2).'],
    tasks: [
        {
            t: 'Bật trial P1/P2', time: '5 phút',
            do: ['Entra admin center → Overview → <b>Try P2</b> (kèm tính năng P1) → activate.'],
            expect: 'License hiện "Microsoft Entra ID P2 (trial)".',
            warn: 'Không có P1/P2 thì bước tạo dynamic group sẽ bị chặn — đây là lý do đề hay gắn dynamic với P1.',
        },
        {
            t: 'Gán license P2 cho user An', time: '4 phút',
            do: ['Users → An → Licenses and applications → Assign → Microsoft Entra ID P2 → Save.'],
            expect: 'An có license (Usage location đã đặt ở ngày 4 nên gán được).',
        },
        {
            t: 'Tạo dynamic group theo department', time: '10 phút',
            do: [
                'Groups → New group. Group type: <b>Security</b>.',
                'Membership type: <b>Dynamic User</b> → Add dynamic query.',
                'Rule: Department equals CNTT → Save.',
                'Review + create.',
            ],
            cmds: [
                { label: 'Biểu thức rule', code: 'user.department -eq "CNTT"' },
            ],
            expect: 'Sau vài phút (bấm "Refresh members" để ép), group hiện An là thành viên <b>mà bạn không thêm tay</b>.',
        },
        {
            t: 'Kiểm chứng tự động', time: '8 phút',
            desc: 'Chứng minh dynamic membership hoạt động thật.',
            do: [
                'Users → All users → New user: tạo <b>binh</b>, Department = CNTT.',
                'Chờ/refresh members của group → Binh tự xuất hiện.',
                'Sửa An: Department = Sales → lưu → refresh → An tự biến mất khỏi group.',
            ],
            expect: 'Thành viên group luôn khớp rule mà không ai sửa group.',
            warn: 'Azure đánh giá lại membership theo chu kỳ + khi thuộc tính đổi; đôi khi cần bấm Refresh Members hoặc chờ 5–15 phút.',
        },
        {
            t: 'Gán license theo group', time: '6 phút',
            do: [
                'Groups → group CNTT → Licenses → Assign → chọn P2 → Save.',
                'Mở một thành viên → xem license có từ group.',
            ],
            expect: 'License gán 1 lần cho group, mọi thành viên tự có.',
        },
    ],
    checklist: [
        'Group dynamic rule department = CNTT.',
        'Thêm user CNTT → tự vào group; đổi sang Sales → tự ra.',
        'License gán theo group, không gán lẻ.',
    ],
    cleanup: [
        'Giữ group + user cho ngày 6 (SSPR dùng nhóm).',
        'Trial P2 tự hết hạn — không sao.',
    ],
};

window.LABS[6] = {
    title: 'Bật SSPR và tự reset mật khẩu',
    intro: 'Mục tiêu: dựng flow user tự lấy lại mật khẩu, và phân biệt SSPR với MFA bằng thao tác thật.',
    prereq: ['User An (ngày 4). Nhóm SSPR-Pilot: tạo nhanh một Security group assigned, thêm An vào.'],
    tasks: [
        {
            t: 'Tạo nhóm pilot', time: '3 phút',
            do: ['Groups → New group (Security, Assigned) tên <code>SSPR-Pilot</code> → thêm An.'],
            expect: 'SSPR-Pilot có 1 thành viên.',
        },
        {
            t: 'Bật SSPR cho nhóm', time: '8 phút',
            do: [
                'Entra → <b>Password reset</b> → Properties.',
                'Enable self-service password reset: <b>Selected</b> → chọn SSPR-Pilot.',
                'Save.',
            ],
            expect: 'Thông báo saved; phạm vi ghi "Selected groups".',
            warn: 'Chọn <b>Selected</b> (không phải All) là best practice khi mới bật — đúng ý "chỉ nhóm pilot" hay ra đề.',
        },
        {
            t: 'Cấu hình phương thức xác thực', time: '6 phút',
            do: [
                'Password reset → Authentication methods.',
                'Bật Email, Mobile phone. Số phương thức yêu cầu khi reset: <b>2</b>. Save.',
            ],
            expect: 'Ít nhất 2 phương thức = Enabled.',
        },
        {
            t: 'User đăng ký phương thức', time: '5 phút',
            do: [
                'Ở tab ẩn danh mở <b>mysignins.microsoft.com</b> hoặc aka.ms/ssprsetup.',
                'Đăng nhập An → Security info → thêm email phụ + số điện thoại.',
            ],
            expect: 'An có 2 phương thức đã đăng ký.',
        },
        {
            t: 'Trải nghiệm reset', time: '6 phút',
            do: [
                'Tab ẩn danh → portal.azure.com → đăng nhập An → bấm <b>Can\'t access your account?</b>',
                'Chọn "I forgot my password" → xác minh 2 phương thức → đặt mật khẩu mới.',
            ],
            expect: 'Reset thành công, đăng nhập lại bằng mật khẩu mới.',
            warn: 'Nếu An là Global Admin → bắt buộc 2 phương thức mạnh, không dùng được security questions. Dùng user thường để thử.',
        },
    ],
    checklist: [
        'SSPR bật cho nhóm Selected, 2 phương thức.',
        'An tự reset được mật khẩu không cần admin.',
        'Giải thích được SSPR ≠ MFA.',
    ],
    cleanup: [
        'Giữ cấu hình SSPR — không tốn tiền.',
        'Có thể tắt SSPR về None nếu muốn dọn.',
    ],
};

window.LABS[7] = {
    title: 'Ôn tập & tự kiểm tra Entra (quiz trên web + lab nhanh)',
    intro: 'Ngày quiz. Ngoài làm 5 câu trên web, lab này ôn lại bằng cách <b>làm nhanh</b> cả 3 chủ đề ngày 4–6 trong 20 phút.',
    prereq: ['Tenant đã có An, group CNTT, SSPR-Pilot từ ngày 4–6.'],
    tasks: [
        {
            t: 'Làm quiz trên web', time: '10 phút',
            do: ['Cuộn lên phần quiz, tự trả lời 5 câu trước khi bấm đáp án.'],
            expect: 'Ghi lại câu sai → mở lại ngày tương ứng.',
        },
        {
            t: 'Flash-lab: tạo member + guest', time: '5 phút',
            do: ['Tạo nhanh user <code>test-member</code> và guest <code>test-guest</code> (email phụ).'],
            expect: 'Thấy ngay khác biệt cột User type.',
        },
        {
            t: 'Flash-lab: dynamic rule', time: '5 phút',
            do: ['Sửa Department của test-member = CNTT → refresh members group CNTT.'],
            expect: 'test-member tự vào group.',
        },
    ],
    checklist: [
        'Quiz ≥ 4/5.',
        'Không cần mở tài liệu mà vẫn làm lại được cả 3 thao tác.',
    ],
    cleanup: [
        '<code>az ad user delete --id test-member@...</code> (xoá 2 user test qua portal Users → Delete).',
        'Giữ An, các group, SSPR.',
    ],
};

window.LABS[8] = {
    title: 'Gán RBAC và kiểm chứng bằng Check access',
    intro: 'Mục tiêu: dựng bộ ba principal + role + scope, rồi <b>chứng minh</b> quyền bằng cách đăng nhập user đó.',
    prereq: ['User An (ngày 4). Một resource group có sẵn tài nguyên để gán — tạo nhanh <code>rg-rbac</code> + 1 storage account.'],
    tasks: [
        {
            t: 'Chuẩn bị tài nguyên đích', time: '5 phút',
            cmds: [
                { label: 'RG + storage', code: 'az group create -n rg-rbac -l southeastasia\naz storage account create -n staz104rbac -g rg-rbac -l southeastasia --sku Standard_LRS' },
            ],
            expect: 'Storage staz104rbac provisioningState Succeeded.',
        },
        {
            t: 'Gán Reader cho An ở RG', time: '6 phút',
            do: [
                'rg-rbac → <b>Access control (IAM)</b> → <b>+ Add</b> → Add role assignment.',
                'Role: <b>Reader</b>. Assign access to: User/group → An. Members: An. Review + assign.',
            ],
            cmds: [
                { label: 'Hoặc CLI', code: 'az role assignment create --assignee an@<tenant> \\\n  --role "Reader" --resource-group rg-rbac' },
            ],
            expect: 'Tab Role assignments liệt kê An — Reader.',
        },
        {
            t: 'Kiểm chứng An chỉ đọc', time: '8 phút',
            desc: 'Dùng InPrivate để không lẫn phiên admin.',
            do: [
                'Tab ẩn danh đăng nhập bằng An → mở rg-rbac.',
                'Thử xem storage: được. Thử <b>Delete</b> hoặc tạo resource mới: nút bị mờ/denied.',
            ],
            expect: 'An thấy tài nguyên nhưng không sửa/xoá — đúng Reader.',
            warn: 'An KHÔNG thấy storage keys (Reader không đọc được secrets) — đây là điểm hay hỏi.',
        },
        {
            t: 'Dùng Check access', time: '5 phút',
            do: ['rg-rbac → IAM → <b>Check access</b> → tab Check access → chọn An → xem bảng quyền.', 'Thử tab "Diagnostic" nếu có.'],
            expect: 'Hiển thị An có Reader ở rg-rbac, kế thừa từ đâu.',
        },
        {
            t: 'Nâng lên Contributor', time: '6 phút',
            do: ['Đổi assignment của An sang <b>Contributor</b> → đăng nhập lại bằng An → tạo 1 container trong storage.'],
            expect: 'Bây giờ An tạo được. Nhưng vào IAM gán quyền → vẫn bị chặn (Contributor không gán quyền).',
            warn: 'Đây chính là bẫy "Contributor làm được mọi thứ" — trừ gán quyền.',
        },
    ],
    checklist: [
        'Reader: xem được, sửa/xoá không.',
        'Contributor: tạo/xoá được, nhưng gán quyền KHÔNG.',
        'Check access chỉ rõ nguồn quyền.',
    ],
    cleanup: [
        '<code>az group delete -n rg-rbac --yes --no-wait</code> (xoá cả storage).',
        'Xoá role assignment nếu còn.',
    ],
};

window.LABS[9] = {
    title: 'Viết custom role & chứng minh NotActions ≠ Deny',
    intro: 'Mục tiêu: tự may role "VM Restart Only" và <b>tận mắt</b> thấy NotActions không chặn bằng deny.',
    prereq: ['rg-rbac có thể tạo lại; cần 1 VM để test restart (dùng B1s cho rẻ).'],
    tasks: [
        {
            t: 'Tạo VM nhỏ để test', time: '8 phút',
            cmds: [
                { label: 'VM Ubuntu B1s (SSH key tự sinh)', code: 'az group create -n rg-rbac -l southeastasia\naz vm create -g rg-rbac -n vm-restart-test --image Ubuntu2204 \\\n  --size Standard_B1s --admin-username azureuser --generate-ssh-keys' },
            ],
            expect: 'VM Running, có public IP.',
            warn: 'Nhớ deallocate/xoá sau lab — VM chạy là tính tiền.',
        },
        {
            t: 'Xuất built-in role để clone', time: '4 phút',
            cmds: [
                { label: 'Lấy role mẫu', code: 'az role definition list --name "Virtual Machine User Login" \\\n  --query "[0]" -o json > base.json' },
            ],
            expect: 'Có file base.json chứa Actions mẫu.',
        },
        {
            t: 'Viết custom role JSON', time: '10 phút',
            do: [
                'Sửa file: đổi Name, IsCustom = true, Actions chỉ giữ restart + read, NotActions thêm delete.',
                'AssignableScopes = subscription hiện tại.',
            ],
            cmds: [
                { label: 'vm-restart-role.json', code: '{\n  "Name": "VM Restart Only",\n  "IsCustom": true,\n  "Description": "Chi restart + xem VM",\n  "Actions": [\n    "Microsoft.Compute/virtualMachines/read",\n    "Microsoft.Compute/virtualMachines/restart/action",\n    "Microsoft.Resources/subscriptions/resourceGroups/read"\n  ],\n  "NotActions": [\n    "Microsoft.Compute/virtualMachines/delete"\n  ],\n  "AssignableScopes": ["/subscriptions/$(az account show --query id -o tsv)"]\n}' },
                { label: 'Tạo role', code: 'az role definition create --role-definition @vm-restart-role.json' },
            ],
            expect: 'Role "VM Restart Only" xuất hiện trong <code>az role definition list</code>.',
        },
        {
            t: 'Gán cho An và test', time: '8 phút',
            do: [
                'Gán "VM Restart Only" cho An ở rg-rbac.',
                'Đăng nhập An: vào VM → Restart chạy được; Delete bị chặn.',
            ],
            expect: 'Đúng như thiết kế role.',
        },
        {
            t: 'Chứng minh NotActions KHÔNG phải deny', time: '10 phút',
            desc: 'Bước quan trọng nhất của bài.',
            do: [
                'Gán THÊM cho An role <b>Virtual Machine Contributor</b> (role này có delete).',
                'Đăng nhập An → thử <b>Delete</b> VM.',
            ],
            expect: 'An xoá được VM, DÙ custom role có NotActions delete! → NotActions chỉ trừ trong role đó; role khác cho phép thì vẫn làm.',
            warn: 'Nếu muốn chặn tuyệt đối phải dùng <b>deny assignment</b> — không phải NotActions. Đây là bẫy số 1 của bài.',
        },
    ],
    checklist: [
        'Custom role tạo và gán được.',
        'Restart ✓, Delete ✕ khi chỉ có custom role.',
        'Delete ✓ khi gán thêm role có delete → chứng minh NotActions ≠ deny.',
    ],
    cleanup: [
        '<code>az group delete -n rg-rbac --yes --no-wait</code>.',
        '<code>az role definition delete --name "VM Restart Only"</code>.',
        'Xoá mọi role assignment của An liên quan.',
    ],
};

window.LABS[10] = {
    title: 'Dựng cây management group & chính sách khu vực',
    intro: 'Mục tiêu: tạo MG, đưa subscription vào, gán policy + RBAC ở MG và thấy kế thừa chảy xuống.',
    prereq: ['Bạn cần quyền Elevated (Global/Admin) ở tenant để tạo MG. Portal → Entra → Roles → gán Elevated Region Administrator/Global Administrator cho mình nếu thiếu.'],
    tasks: [
        {
            t: 'Gán quyền quản trị MG cho chính mình', time: '5 phút',
            do: ['Entra admin center → Roles → <b>User role</b> tìm "Management Group Contributor" hoặc "User Access Administrator" ở root → gán cho bạn.'],
            expect: 'Không có bước này thì bước sau báo Forbidden.',
        },
        {
            t: 'Tạo management group', time: '5 phút',
            cmds: [
                { label: 'Tạo 2 MG', code: 'az account management-group create --name mg-prod --display-name "Production"\naz account management-group create --name mg-nonprod --display-name "Non-Prod"' },
            ],
            expect: 'Portal → Management groups thấy mg-prod, mg-nonprod dưới Root.',
        },
        {
            t: 'Đưa subscription vào MG', time: '5 phút',
            cmds: [
                { label: 'Move sub', code: 'SUB=$(az account show --query id -o tsv)\naz account management-group subscription add --name mg-nonprod --subscription $SUB' },
            ],
            expect: 'Cây mg-nonprod chứa subscription của bạn.',
        },
        {
            t: 'Gán policy ở MG', time: '10 phút',
            do: [
                'Portal → Policy → Definitions → tìm <b>"Allowed locations"</b> → Assign.',
                'Scope: mg-nonprod. Parameter: chọn chỉ southeastasia, eastasia.',
            ],
            cmds: [
                { label: 'Hoặc CLI', code: 'az policy assignment create --name "chi-SEA" \\\n  --policy e56962a6-4747-49cd-b67b-bf8b01975c4c \\\n  --enforcement-mode Default \\\n  --params \'{"listOfAllowedLocations":{"value":["southeastasia","eastasia"]}}\' \\\n  --scope /providers/Microsoft.Management/managementGroups/mg-nonprod' },
            ],
            expect: 'Thử tạo storage ở westus trong subscription đó → bị <b>Deny</b> kèm message chỉ tên policy.',
        },
        {
            t: 'Gán RBAC ở MG', time: '6 phút',
            cmds: [
                { label: 'Reader cho An ở MG', code: 'az role assignment create --assignee an@<tenant> --role Reader \\\n  --scope /providers/Microsoft.Management/managementGroups/mg-nonprod' },
            ],
            expect: 'An đọc được subscription trong mg-nonprod nhờ kế thừa.',
        },
    ],
    checklist: [
        'Cây MG dựng được, subscription nằm trong mg-nonprod.',
        'Policy ở MG chặn tạo tài nguyên ngoài region cho phép.',
        'RBAC ở MG kế thừa xuống subscription.',
    ],
    cleanup: [
        'Gỡ policy assignment: <code>az policy assignment delete --name "chi-SEA" --scope /providers/Microsoft.Management/managementGroups/mg-nonprod</code>.',
        'Đưa subscription về Root: <code>az account management-group subscription remove --name mg-nonprod --subscription $SUB</code>.',
        'Xoá MG: <code>az account management-group delete --name mg-prod</code> và mg-nonprod.',
    ],
};

window.LABS[11] = {
    title: 'Metadata location vs region tài nguyên, và move',
    intro: 'Mục tiêu: chứng minh RG ở region A nhưng tài nguyên chạy ở region B, rồi move giữa RG.',
    prereq: [],
    tasks: [
        {
            t: 'Tạo RG ở Singapore, VM ở Nhật', time: '10 phút',
            cmds: [
                { label: 'RG SEA nhưng storage Japan', code: 'az group create -n rg-cu -l southeastasia\naz storage account create -n staz104move -g rg-cu -l japaneast --sku Standard_LRS' },
            ],
            expect: 'RG location = southeastasia, nhưng storage account location = japaneast. Cả hai cùng tồn tại — hợp lệ.',
            warn: 'Nhiều người tưởng RG ép region tài nguyên. Không — RG location chỉ nơi lưu metadata.',
        },
        {
            t: 'Tạo RG đích và move', time: '8 phút',
            cmds: [
                { label: 'RG mới + move', code: 'az group create -n rg-moi -l westeurope\nRID=$(az storage account show -n staz104move -g rg-cu --query id -o tsv)\naz resource move --destination-group rg-moi --ids $RID' },
            ],
            expect: 'Move xong, storage nằm trong rg-moi nhưng <b>vẫn ở japaneast</b> (move RG không đổi region).',
        },
        {
            t: 'Chứng minh move khoá ghi', time: '(quan sát)',
            do: ['Trong lúc move đang chạy, thử tạo resource mới trong rg-cu → có thể bị lỗi "locked".'],
            expect: 'Cả RG nguồn và đích bị khoá thao tác ghi trong thời gian move.',
        },
    ],
    checklist: [
        'RG location ≠ resource location.',
        'Move RG không đổi region tài nguyên.',
        'Move khoá ghi cả 2 RG tạm thời.',
    ],
    cleanup: [
        '<code>az group delete -n rg-moi --yes --no-wait</code> (xoá storage).',
        '<code>az group delete -n rg-cu --yes --no-wait</code>.',
    ],
};

window.LABS[12] = {
    title: 'Gán Policy Deny / Audit và đọc compliance',
    intro: 'Mục tiêu: tạo 2 policy (1 chặn, 1 ghi nhận) và thấy hành vi khác nhau bằng thao tác thật.',
    prereq: ['Một RG sạch: <code>az group create -n rg-pol -l southeastasia</code>.'],
    tasks: [
        {
            t: 'Policy DENY vị trí', time: '8 phút',
            do: [
                'Policy → Assign → "Allowed locations" → scope rg-pol, chỉ southeastasia.',
                'Thử tạo storage ở westus trong rg-pol.',
            ],
            expect: 'Request <b>bị từ chối ngay</b>, error nêu "disallowed by policy".',
        },
        {
            t: 'Policy AUDIT tag', time: '8 phút',
            do: [
                'Assign built-in <b>"Require tag on resource groups"</b> hoặc "Not allowed resource types" ở chế độ Audit.',
                'Tạo storage KHÔNG tag → vẫn tạo được.',
                'Policy → <b>Compliance</b> → xem resource bị flag vi phạm.',
            ],
            expect: 'Audit cho qua nhưng ghi nhận vi phạm trong Compliance (có thể chờ ~30 phút để cập nhật).',
        },
        {
            t: 'Initiative gom policy', time: '8 phút',
            do: [
                'Policy → Initiatives → New, thêm 2 definition đã dùng.',
                'Gán 1 initiative thay vì 2 policy lẻ.',
            ],
            expect: 'Một assignment quản nhiều luật.',
        },
        {
            t: 'Remediation', time: '6 phút',
            do: ['Policy → Remediation → Create task cho assignment Audit → chạy trên rg-pol.'],
            expect: 'Task sửa/ghi nhận tài nguyên vi phạm cũ.',
        },
    ],
    checklist: [
        'Deny chặn tức thì; Audit chỉ ghi nhận.',
        'Compliance dashboard hiện % vi phạm.',
        'Initiative gán 1 lần áp nhiều policy.',
    ],
    cleanup: [
        'Gỡ assignments: <code>az policy assignment list --scope /subscriptions/$(az account show --query id -o tsv)/resourceGroups/rg-pol</code> rồi delete từng cái.',
        '<code>az group delete -n rg-pol --yes --no-wait</code>.',
    ],
};

window.LABS[13] = {
    title: 'Khoá lock và dán tag — kiểm chứng hành vi',
    intro: 'Mục tiêu: đặt lock, thử xoá/sửa để thấy CanNotDelete vs ReadOnly, rồi chứng minh tag KHÔNG kế thừa.',
    prereq: ['<code>az group create -n rg-lock -l southeastasia</code> + 1 storage trong đó.'],
    tasks: [
        {
            t: 'CanNotDelete chặn xoá', time: '6 phút',
            cmds: [
                { label: 'Đặt lock', code: 'az lock create -n chong-xoa --lock-type CanNotDelete -g rg-lock' },
                { label: 'Thử xoá RG', code: 'az group delete -n rg-lock --yes  # sẽ báo lỗi Lease/Lock' },
            ],
            expect: 'Lỗi: "cannot delete ... resource locks".',
        },
        {
            t: 'Đổi sang ReadOnly', time: '6 phút',
            do: ['Xoá lock cũ, đặt ReadOnly → thử tạo thêm container / list keys.'],
            cmds: [
                { label: 'ReadOnly chặn ghi', code: 'az lock delete -n chong-xoa -g rg-lock\naz lock create -n chi-doc --lock-type ReadOnly -g rg-lock\naz storage account keys list -n <ten-st> -g rg-lock  # POST → bị chặn' },
            ],
            expect: 'Thao tác ghi (kể cả list keys là POST) bị chặn — ReadOnly mạnh hơn vẻ ngoài.',
        },
        {
            t: 'Contributor không gỡ được lock', time: '5 phút',
            do: ['Đăng nhập An (Contributor ở rg-lock) → thử xoá lock → Forbidden.'],
            expect: 'Cần quyền Microsoft.Authorization/locks/* (Owner/UAA) mới gỡ lock.',
        },
        {
            t: 'Tag và kế thừa', time: '8 phút',
            do: [
                'Gắn tag <code>env=prod</code> cho RG: <code>az group update -n rg-lock --tags env=prod</code>.',
                'Kiểm tra storage bên trong có tự nhận tag không.',
            ],
            expect: 'Storage <b>KHÔNG</b> tự có tag → tag không kế thừa. Muốn kế thừa dùng policy Modify.',
            warn: 'Đối lập với lock (kế thừa xuống). Cặp này hay ra đề.',
        },
    ],
    checklist: [
        'CanNotDelete: sửa được, xoá không.',
        'ReadOnly: chặn mọi ghi.',
        'Tag không tự kế thừa từ RG.',
    ],
    cleanup: [
        'Gỡ lock TRƯỚC rồi mới xoá RG: <code>az lock delete -n chi-doc -g rg-lock</code>.',
        '<code>az group delete -n rg-lock --yes --no-wait</code>.',
    ],
};

window.LABS[14] = {
    title: 'Đặt budget, tạo alert và đọc Advisor',
    intro: 'Mục tiêu: dựng ngân sách + alert, và chứng minh budget KHÔNG tự tắt máy.',
    prereq: [],
    tasks: [
        {
            t: 'Tạo budget', time: '8 phút',
            do: [
                'Portal → <b>Cost Management + Billing</b> → Cost Management → <b>Budgets</b> → + Add.',
                'Scope subscription, Amount $10, Period Monthly.',
            ],
            expect: 'Budget xuất hiện với thanh chi tiêu hiện tại.',
        },
        {
            t: 'Alert 80% actual + 100% forecast', time: '6 phút',
            do: ['Trong budget → Alert → thêm alert 80% (Actual) và 100% (Forecast), email của bạn.'],
            expect: 'Cảnh báo forecast = dự báo cuối kỳ sẽ chạm, báo sớm hơn actual.',
        },
        {
            t: 'Chứng minh budget không chặn chi tiêu', time: '(quan sát)',
            do: ['Đọc docs/portal: budget chỉ gửi notification, KHÔNG dừng deploy hay tắt máy.'],
            expect: 'Vượt 100% tài nguyên vẫn chạy, tiền vẫn tính — muốn chặn phải tự viết automation.',
        },
        {
            t: 'Đọc Azure Advisor', time: '6 phút',
            do: ['Portal → Advisor → xem 5 tab (Cost, Security, Reliability, Performance, Operational excellence).'],
            expect: 'Có ít nhất 1 khuyến nghị (tài khoản mới thường có mục "close idle resources").',
        },
        {
            t: 'Auto-shutdown VM dev', time: '5 phút',
            cmds: [
                { label: 'Tạo VM rồi hẹn tắt 19:00', code: 'az group create -n rg-cost -l southeastasia\naz vm create -g rg-cost -n vm-dev --image Ubuntu2204 --size Standard_B1s \\\n  --admin-username azureuser --generate-ssh-keys\naz vm auto-shutdown -g rg-cost -n vm-dev --time 1900' },
            ],
            expect: 'VM có thuộc tính auto-shutdown 19:00 UTC.',
            warn: 'Deallocate (Stop) mới ngừng tính tiền compute; shutdown trong OS thì vẫn tính.',
        },
    ],
    checklist: [
        'Budget + alert 80/100 tạo xong.',
        'Nói được budget không phải cái phanh.',
        'Advisor có khuyến nghị, VM dev đã hẹn giờ tắt.',
    ],
    cleanup: [
        '<code>az vm deallocate -g rg-cost -n vm-dev</code> rồi <code>az group delete -n rg-cost --yes --no-wait</code>.',
        'Xoá budget/alert nếu muốn dọn hẳn.',
    ],
};

window.LABS[15] = {
    title: 'Quiz chốt Governance + flash-lab tổng hợp',
    intro: 'Ngày quiz. Sau khi làm 5 câu, chạy một chuỗi gộp RBAC + Policy + Lock để khoá kiến thức cả mảng.',
    prereq: [],
    tasks: [
        {
            t: 'Làm quiz trên web', time: '10 phút',
            do: ['Trả lời 5 câu, ghi câu sai.'],
            expect: '≥ 4/5. Sai câu NotActions/deny → đọc lại ngày 9.',
        },
        {
            t: 'Flash-lab tổng hợp', time: '15 phút',
            do: [
                'Tạo rg-mix, gán Reader cho An (RBAC).',
                'Gán policy Deny region (Policy).',
                'Đặt CanNotDelete lock (Lock).',
                'Gắn tag env=dev ở RG (Tag).',
            ],
            cmds: [
                { label: 'Chuỗi nhanh', code: 'az group create -n rg-mix -l southeastasia\naz lock create -n guard --lock-type CanNotDelete -g rg-mix\naz group update -n rg-mix --tags env=dev' },
            ],
            expect: 'Cả 4 mảnh governance cùng áp dụng lên một RG.',
        },
    ],
    checklist: [
        'Quiz ≥ 4/5.',
        'Làm lại được RBAC + Policy + Lock + Tag không nhìn tài liệu.',
    ],
    cleanup: [
        '<code>az lock delete -n guard -g rg-mix</code> rồi <code>az group delete -n rg-mix --yes --no-wait</code>.',
    ],
};

window.LABS[16] = {
    title: 'Lab tổng hợp Identity & Governance — công ty Contoso',
    intro: 'Bài kiểm tra cuối giai đoạn. Dựng một kịch bản doanh nghiệp thật dùng <b>toàn bộ</b> ngày 4–15. Làm chậm, kiểm chứng từng yêu cầu bằng cách đăng nhập đúng vai trò.',
    prereq: ['Trial Entra P2 còn hạn (dynamic group + license).', 'Ít nhất 2 subscription càng tốt; không thì dùng 1 sub + giả lập nhánh.'],
    tasks: [
        {
            t: 'Yêu cầu 1 — nhóm nhân sự tự động', time: '10 phút',
            do: ['Tạo dynamic group <code>GG-CNTT</code> rule <code>user.department -eq "CNTT"</code>. Tạo 2 user có department CNTT → tự vào.'],
            expect: '2 thành viên tự có, không thêm tay.',
        },
        {
            t: 'Yêu cầu 2 — team Web chỉ restart VM prod', time: '15 phút',
            do: ['Custom role "VM Restart Only" (ngày 9) gán cho user <code>web01</code> ở <code>rg-prod</code>.'],
            expect: 'web01 restart ✓, delete ✕.',
        },
        {
            t: 'Yêu cầu 3 — bắt buộc tag env', time: '12 phút',
            do: ['Policy <b>Modify</b> copy tag env từ RG xuống resource; chạy remediation.'],
            expect: 'Resource thiếu tag tự được bổ sung sau remediation.',
        },
        {
            t: 'Yêu cầu 4 — prod không xoá nhầm', time: '6 phút',
            do: ['CanNotDelete lock trên rg-prod. Thử xoá bằng account admin → chặn.'],
            expect: 'Kể cả Owner không xoá được khi chưa gỡ lock.',
        },
        {
            t: 'Yêu cầu 5 — dev giới hạn region + budget', time: '10 phút',
            do: ['Policy Allowed locations ở MG dev + Budget $20 alert 80%.'],
            expect: 'Dev tạo ngoài region bị Deny; budget hiện alert.',
        },
        {
            t: 'Yêu cầu 6 — đối tác đọc báo cáo', time: '12 phút',
            do: [
                'Mời guest, tạo container <code>bao-cao</code> trong storage.',
                'Gán <b>Storage Blob Data Reader</b> (data plane!) cho guest ở scope container.',
                'SAS hoặc Entra — thử đọc container khác → bị chặn.',
            ],
            expect: 'Guest chỉ đọc đúng container được giao.',
            warn: 'Dùng role data plane (Storage Blob Data Reader), KHÔNG phải Reader quản lý — Reader không đọc được blob.',
        },
    ],
    checklist: [
        'Dynamic group tự gom user CNTT.',
        'Team Web restart được, xoá không được.',
        'Policy Modify + remediation bổ sung tag.',
        'rg-prod khoá CanNotDelete.',
        'MG dev chặn region, có budget.',
        'Guest chỉ đọc đúng container báo cáo.',
    ],
    cleanup: [
        'Gỡ toàn bộ lock trước, rồi <code>az group delete</code> rg-prod, rg-dev.',
        'Xoá policy assignments, custom role, dynamic group, user test, guest.',
        'Kiểm tra <code>az group list</code> còn lại đúng những gì bạn định giữ.',
    ],
};