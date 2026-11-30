/* Giai đoạn 1 · Identity & Governance — phần A (Ngày 4–9) */
window.DAYS = window.DAYS || [];
window.DAYS.push(
    {
        day: 4, phase: 1, type: 'lesson',
        title: 'Microsoft Entra ID: tenant, user & guest (B2B)',
        summary: 'Danh tính là cửa ngõ vào Azure. Hiểu tenant, tạo user nội bộ, mời guest bên ngoài — mở đầu mảng nặng ký nhất đề thi.',
        goals: [
            'Hiểu tenant là gì và quan hệ tenant ↔ subscription ↔ domain',
            'Tạo user nội bộ với UPN đúng chuẩn',
            'Mời guest (B2B) và hiểu guest đăng nhập bằng danh tính của họ',
        ],
        sections: [
            {
                h: 'Entra ID là gì? (tên cũ: Azure AD)', body: [
                    '<strong>Microsoft Entra ID</strong> là dịch vụ danh tính & truy cập (IDaaS) của Microsoft — xác thực (authentication: bạn là ai) và uỷ quyền (authorization: bạn được làm gì). Đổi tên từ Azure Active Directory cuối 2023, tài liệu cũ vẫn gọi Azure AD.',
                    '<strong>Tenant</strong> = một instance Entra ID riêng của tổ chức — "ngôi nhà danh tính". Mỗi tenant có domain mặc định <code>tencongty.onmicrosoft.com</code>, có thể gắn custom domain (contoso.com) sau khi verify bằng TXT record.',
                    'Quan hệ: 1 tenant có thể chứa nhiều subscription (trust). 1 subscription chỉ trust đúng 1 tenant tại một thời điểm. Entra ID ≠ RBAC: Entra quản danh tính & đăng nhập; RBAC (ngày 8) quản quyền trên tài nguyên Azure.',
                ]
            },
            {
                h: 'User nội bộ (member)', body: [
                    'Tạo trong Entra admin center → Users → New user. Các trường quan trọng:',
                ], table: {
                    head: ['Trường', 'Ý nghĩa', 'Ví dụ'],
                    rows: [
                        ['User principal name (UPN)', 'Tên đăng nhập dạng user@domain', 'an@contoso.onmicrosoft.com'],
                        ['Display name', 'Tên hiển thị', 'Nguyen Van An'],
                        ['Password', 'Tự sinh hoặc tự đặt; bắt đổi lần đầu', 'auto-generate'],
                        ['Properties', 'Chức danh, phòng ban, manager...', 'IT Admin / CNTT'],
                        ['Usage location', 'BẮT BUỘC trước khi gán license', 'VN'],
                    ],
                }, body2: [
                    'UPN là thứ user gõ ở màn đăng nhập — đề thi hay hỏi định dạng này. Properties (department, jobTitle) là nguyên liệu cho dynamic group (ngày 5).',
                    'Xoá user → vào thùng rác 30 ngày (soft delete), khôi phục được trong thời gian đó; sau 30 ngày mất vĩnh viễn.',
                ]
            },
            {
                h: 'Guest (B2B collaboration)', body: [
                    '<strong>Guest</strong> = người ngoài tổ chức (đối tác, nhà thầu) được mời vào tenant qua email. Cơ chế <strong>B2B</strong>: họ đăng nhập bằng <strong>danh tính có sẵn của họ</strong> (tài khoản công ty họ, Microsoft account, Gmail...) — bạn KHÔNG quản mật khẩu của guest.',
                    'Flow: New guest user → nhập email → gửi invitation → guest bấm link redeem → xuất hiện trong tenant với UserType = Guest. Guest mặc định bị hạn chế đọc directory (không liệt kê hết user như member).',
                    'So sánh nhanh: <strong>Member</strong> — mật khẩu nằm trong tenant bạn, toàn quyền directory mặc định. <strong>Guest</strong> — mật khẩu nằm chỗ khác, quyền directory hạn chế. Cả hai đều gán RBAC được như nhau.',
                ]
            },
            {
                h: 'Bulk operations & self-service', body: [
                    'Tạo/xoá/mời hàng loạt bằng file CSV (Bulk create, Bulk invite). Tải template CSV mẫu từ portal, điền, upload — job chạy nền có log lỗi từng dòng.',
                ]
            },
        ],
        commands: [
            { label: 'Tạo user bằng CLI', code: 'az ad user create --display-name "Nguyen Van An" \\\n  --user-principal-name an@contoso.onmicrosoft.com \\\n  --password "TamPass123!" --force-change-password-next-sign-in true' },
            { label: 'Liệt kê user', code: 'az ad user list --query "[].{ten:displayName,upn:userPrincipalName}" -o table' },
            { label: 'Mời guest bằng CLI', code: 'az ad user create --display-name "Binh Guest" \\\n  --user-principal-name "binh_gmail.com#EXT#@contoso.onmicrosoft.com" \\\n  --password "TamPass123!"' },
        ],
        examTips: [
            'Guest đăng nhập bằng danh tính CỦA HỌ — bạn không reset được mật khẩu guest.',
            'UPN dạng user@domain — đừng nhầm với Object ID (GUID).',
            'Gán license bắt buộc có Usage location trước.',
            'User xoá khôi phục được trong 30 ngày.',
            '1 subscription chỉ trust 1 tenant; 1 tenant chứa nhiều subscription.',
        ],
        lab: {
            title: 'Tạo user & mời guest', steps: [
                'Entra admin center → tạo user an@<tenant>.onmicrosoft.com, đặt Usage location = VN.',
                'Xem Properties: điền department = CNTT (dùng cho ngày 5).',
                'New guest user: mời email cá nhân thứ hai của bạn, mở mail bấm redeem.',
                'So sánh cột UserType của 2 account vừa tạo.',
                'Xoá user thử → vào Deleted users khôi phục lại.',
            ]
        },
        links: [
            { label: 'Entra ID overview', url: 'https://learn.microsoft.com/entra/fundamentals/whatis' },
            { label: 'Tạo user mới', url: 'https://learn.microsoft.com/entra/fundamentals/how-to-create-delete-users' },
            { label: 'B2B collaboration', url: 'https://learn.microsoft.com/entra/external-id/what-is-b2b' },
        ],
    },
    {
        day: 5, phase: 1, type: 'lesson',
        title: 'Groups: Security vs Microsoft 365, assigned vs dynamic',
        summary: 'Gom user vào nhóm để gán quyền và license một lần cho cả nhóm. Dynamic membership tự thêm/bớt thành viên theo rule.',
        goals: [
            'Phân biệt Security group và Microsoft 365 group',
            'Phân biệt assigned và dynamic membership',
            'Viết rule dynamic đơn giản và biết yêu cầu license P1',
            'Hiểu gán license theo group (group-based licensing)',
        ],
        sections: [
            {
                h: 'Vì sao cần group?', body: [
                    'Gán quyền/license cho 1000 user lẻ = 1000 thao tác, và mỗi lần nhân sự thay đổi phải làm lại. Group giải quyết: gán 1 lần cho nhóm, thành viên vào/ra nhóm tự hưởng/mất quyền. Đây là nền của quản trị quy mô lớn.',
                ]
            },
            {
                h: 'Hai loại group', table: {
                    head: ['Loại', 'Mục đích', 'Dùng trong AZ-104'],
                    rows: [
                        ['Security group', 'Gán quyền truy cập tài nguyên (RBAC), license', 'Trọng tâm đề thi'],
                        ['Microsoft 365 group', 'Cộng tác: mailbox chung, Teams, SharePoint, Planner', 'Ít gặp, biết để phân biệt'],
                    ],
                }, body: [
                    'Security group chứa: user, thiết bị, service principal, và cả group khác (nested — lưu ý: nested không áp dụng cho gán license). Microsoft 365 group chỉ chứa user.',
                ]
            },
            {
                h: 'Assigned vs Dynamic membership', body: [
                    '<strong>Assigned</strong>: bạn tự tay thêm/bớt từng thành viên. Đơn giản, mọi license đều dùng được.',
                    '<strong>Dynamic</strong>: thành viên tự động theo rule trên thuộc tính user/device. User mới có department = CNTT → tự vào nhóm; chuyển phòng → tự rời. Rule chạy lại mỗi khi thuộc tính đổi + quét định kỳ.',
                    'Yêu cầu license: dynamic group cần <strong>Entra ID P1</strong> (mỗi user chịu rule cần 1 license P1, không cần license cho guest theo tỷ lệ 1:5). Một group chỉ chọn MỘT kiểu: dynamic user HOẶC dynamic device, không trộn.',
                ]
            },
            {
                h: 'Cú pháp rule dynamic', body: [
                    'Rule là biểu thức: <code>thuộc_tính toán_tử giá_trị</code>. Toán tử: -eq (bằng), -ne, -contains, -startsWith, -in, -match...',
                ]
            },
            {
                h: 'Group-based licensing', body: [
                    'Gán license cho GROUP thay vì từng user: Entra → Groups → chọn group → Licenses → Assign. Thành viên tự được cấp; rời nhóm tự thu hồi. Kết hợp dynamic group = quy trình onboarding/offboarding tự động hoàn toàn.',
                    'Lỗi gán license hay gặp: thiếu Usage location, hết số lượng license, service bị trùng. Portal hiện lỗi từng user trong mục Licenses của group.',
                ]
            },
        ],
        commands: [
            { label: 'Rule: phòng CNTT', code: 'user.department -eq "CNTT"' },
            { label: 'Rule: kết hợp điều kiện', code: '(user.department -eq "Sales") and (user.usageLocation -eq "VN")' },
            { label: 'Rule: mọi guest', code: 'user.userType -eq "Guest"' },
            { label: 'Tạo security group bằng CLI', code: 'az ad group create --display-name "Nhom-CNTT" --mail-nickname "nhom-cntt"' },
            { label: 'Thêm thành viên', code: 'az ad group member add --group "Nhom-CNTT" \\\n  --member-id <object-id-cua-user>' },
        ],
        examTips: [
            'Dynamic membership cần Entra ID P1 — câu hỏi license kinh điển.',
            'Một group không vừa dynamic user vừa dynamic device.',
            'Gán license theo group: thành viên rời nhóm → license tự thu hồi.',
            'Security group để gán RBAC; M365 group để cộng tác — đừng chọn nhầm.',
            'Nested group KHÔNG áp dụng cho group-based licensing.',
        ],
        lab: {
            title: 'Dynamic group hút user', steps: [
                'Tạo Security group "Nhom-CNTT", Membership type = Dynamic User.',
                'Rule: user.department -eq "CNTT".',
                'Sửa department của user An (ngày 4) thành CNTT → chờ vài phút, xem An tự vào nhóm.',
                'Đổi department thành Sales → An tự rời nhóm.',
                '(Nếu có license P1 trial) gán license cho nhóm và quan sát.',
            ]
        },
        links: [
            { label: 'Dynamic membership rules', url: 'https://learn.microsoft.com/entra/identity/users/groups-dynamic-membership' },
            { label: 'Group-based licensing', url: 'https://learn.microsoft.com/entra/identity/users/licensing-groups-assign' },
            { label: 'Quản lý groups', url: 'https://learn.microsoft.com/entra/fundamentals/how-to-manage-groups' },
        ],
    },
    {
        day: 6, phase: 1, type: 'lesson',
        title: 'License & SSPR — tự reset mật khẩu',
        summary: 'License quyết định tính năng Entra ID; SSPR cho user tự lấy lại mật khẩu khỏi gọi IT. Phân biệt SSPR với MFA là bẫy quen của đề.',
        goals: [
            'Nắm 3 bậc license Entra: Free / P1 / P2 và tính năng từng bậc',
            'Bật SSPR cho nhóm chọn trước, cấu hình phương thức xác thực',
            'Phân biệt SSPR (reset) vs MFA (bảo vệ đăng nhập) vs password writeback',
        ],
        sections: [
            {
                h: 'Ba bậc license Entra ID', table: {
                    head: ['Tính năng', 'Free', 'P1', 'P2'],
                    rows: [
                        ['User/group cơ bản, SSO, MFA cơ bản', '✓', '✓', '✓'],
                        ['Dynamic group', '—', '✓', '✓'],
                        ['SSPR + password writeback về AD', 'chỉ cloud user', '✓', '✓'],
                        ['Conditional Access', '—', '✓', '✓'],
                        ['Entra Connect (sync AD on-prem)', '✓', '✓', '✓'],
                        ['Identity Protection (risk-based)', '—', '—', '✓'],
                        ['PIM (quyền just-in-time)', '—', '—', '✓'],
                    ],
                }
            },
            {
                h: 'SSPR — Self-Service Password Reset', body: [
                    'Vấn đề: "quên mật khẩu" là loại ticket IT nhiều nhất. SSPR cho user tự reset qua xác minh đa phương thức, không cần gọi helpdesk.',
                    'Cấu hình: Entra → Password reset → Properties → chọn phạm vi <strong>None / Selected (nhóm) / All</strong>. Best practice: bật cho nhóm pilot trước (Selected), rồi mở rộng All.',
                    'Authentication methods: email, điện thoại (SMS/call), app notification/code, security questions (chỉ dùng cho reset, không cho đăng nhập). Admin cấu hình yêu cầu <strong>1 hoặc 2 phương thức</strong>. Lưu ý: admin account luôn yêu cầu 2 phương thức mạnh, không dùng security questions.',
                ]
            },
            {
                h: 'SSPR ≠ MFA — đừng nhầm', table: {
                    head: ['', 'SSPR', 'MFA'],
                    rows: [
                        ['Mục đích', 'Lấy lại quyền vào khi QUÊN mật khẩu', 'Thêm lớp xác minh KHI đăng nhập'],
                        ['Kích hoạt', 'User chủ động bấm "Forgot password"', 'Tự động theo policy mỗi lần vào'],
                        ['Phương thức', 'Email, phone, questions...', 'App, FIDO2, phone...'],
                    ],
                }, body: [
                    'Combined registration: user đăng ký phương thức MỘT lần dùng cho cả SSPR lẫn MFA (Entra → User settings → combined security information registration).',
                ]
            },
            {
                h: 'Password writeback (P1)', body: [
                    'Môi trường hybrid (AD on-prem sync lên Entra bằng Entra Connect): user reset trên cloud, mật khẩu mới phải <strong>ghi ngược về AD on-prem</strong> — đó là password writeback. Cần P1 + bật trong Entra Connect. Không có writeback: user reset cloud xong vẫn không đăng nhập máy công ty được.',
                ]
            },
        ],
        commands: [
            { label: 'Xem license SKU của tenant', code: 'az ad signed-in-user show --query assignedLicenses' },
            { label: 'Gán license cho user (PowerShell)', code: 'Set-MgUserLicense -UserId an@contoso.onmicrosoft.com \\\n  -AddLicenses @{SkuId = "<sku-guid>"} -RemoveLicenses @()' },
        ],
        examTips: [
            'SSPR khác MFA — đọc kỹ câu hỏi đang hỏi "reset" hay "bảo vệ đăng nhập".',
            'Writeback về AD on-prem cần P1 + Entra Connect.',
            'SSPR bật theo phạm vi None/Selected/All — đề hay hỏi "chỉ nhóm pilot".',
            'Admin luôn cần 2 phương thức mạnh để reset — không đổi được.',
            'Security questions chỉ dùng cho SSPR, không phải MFA.',
        ],
        lab: {
            title: 'Bật SSPR cho nhóm pilot', steps: [
                'Tạo group "SSPR-Pilot", thêm user An vào.',
                'Entra → Password reset → Properties → Selected → chọn nhóm SSPR-Pilot.',
                'Authentication methods: chọn Email + Mobile phone, yêu cầu 2 phương thức.',
                'Đăng ký phương thức cho user An (aka.ms/ssprsetup).',
                'Mở cửa sổ ẩn danh → đăng nhập An → Forgot my password → trải nghiệm flow reset.',
            ]
        },
        links: [
            { label: 'SSPR overview', url: 'https://learn.microsoft.com/entra/identity/authentication/concept-sspr-howitworks' },
            { label: 'SSPR licensing', url: 'https://learn.microsoft.com/entra/identity/authentication/concept-sspr-licensing' },
            { label: 'Entra ID pricing/tiers', url: 'https://www.microsoft.com/security/business/microsoft-entra-pricing' },
        ],
    },
    {
        day: 7, phase: 1, type: 'quiz',
        title: '🔁 Quiz: Ôn Entra ID (ngày 4–6)',
        summary: '5 câu hỏi củng cố tenant/user/guest, groups và SSPR. Tự trả lời trước khi xem đáp án!',
        goals: ['Kiểm tra hiểu biết ngày 4–6', 'Phát hiện chỗ hổng để học lại đúng chỗ'],
        sections: [],
        quiz: [
            {
                q: 'Guest được mời vào tenant của bạn đăng nhập bằng danh tính ở đâu?',
                opts: ['Tenant của bạn cấp mật khẩu mới', 'Danh tính có sẵn của chính họ', 'Microsoft cấp tài khoản chung'],
                ok: 1, why: 'B2B: guest dùng tài khoản sẵn có (công ty họ, Gmail...). Bạn chỉ quản quyền của họ trong tenant, không quản mật khẩu.'
            },
            {
                q: 'Group tự động thêm user khi department = CNTT. Loại membership nào và cần license gì?',
                opts: ['Assigned — Free là đủ', 'Dynamic — cần Entra ID P1', 'Direct — cần P2'],
                ok: 1, why: 'Dynamic membership chạy rule user.department -eq "CNTT", yêu cầu license Entra ID P1.'
            },
            {
                q: 'User quên mật khẩu, muốn tự lấy lại không gọi IT. Bật tính năng gì?',
                opts: ['MFA', 'SSPR', 'Conditional Access'],
                ok: 1, why: 'SSPR = self-service password reset. MFA là thêm lớp xác minh khi đăng nhập — khái niệm khác.'
            },
            {
                q: 'Cấp license cho 1000 user mới nhanh nhất bằng cách nào?',
                opts: ['Gán lẻ từng user trong portal', 'Gán theo group (group-based licensing)', 'Chạy script gán từng người'],
                ok: 1, why: 'Gán license cho group: vào nhóm tự có, rời nhóm tự thu hồi. Kết hợp dynamic group là tự động hoàn toàn.'
            },
            {
                q: 'Chuỗi an@contoso.onmicrosoft.com dùng để đăng nhập gọi là gì?',
                opts: ['UPN (User Principal Name)', 'DNS record', 'Object ID'],
                ok: 0, why: 'UPN dạng user@domain. Object ID là GUID — khác hoàn toàn.'
            },
        ],
        commands: [], examTips: [], links: [],
    },
    {
        day: 8, phase: 1, type: 'lesson',
        title: 'Azure RBAC: ai · làm gì · ở đâu',
        summary: 'Role-Based Access Control trả lời câu hỏi phân quyền bằng bộ ba: security principal + role definition + scope.',
        goals: [
            'Hiểu 3 thành phần của role assignment',
            'Phân biệt Owner / Contributor / Reader chính xác từng quyền',
            'Hiểu scope lồng nhau và quyền kế thừa chảy xuống',
            'Áp dụng nguyên tắc least privilege',
        ],
        sections: [
            {
                h: 'RBAC vs Entra roles — hai hệ quyền khác nhau', body: [
                    '<strong>Entra roles</strong> (Global Admin, User Admin...) quản lý <em>dịch vụ danh tính</em>: tạo user, reset mật khẩu, quản tenant. <strong>Azure RBAC</strong> quản lý <em>tài nguyên Azure</em>: VM, storage, mạng. Một người có thể có quyền ở cả hai hệ — độc lập nhau.',
                    'Lưu ý: Global Admin có thể tự nâng mình lên User Access Administrator ở root scope — cửa hậu cần biết để audit.',
                ]
            },
            {
                h: 'Bộ ba role assignment', body: [
                    '<strong>1. Security principal</strong> — AI: user, group, service principal (app), managed identity.',
                    '<strong>2. Role definition</strong> — GÓI QUYỀN: tập hợp actions/notActions. Built-in (hơn 100 cái) hoặc custom (ngày 9).',
                    '<strong>3. Scope</strong> — Ở ĐÂU: management group → subscription → resource group → từng resource.',
                    'Ghép lại thành <strong>role assignment</strong>: "An + Reader + rg-demo" = An chỉ đọc được mọi thứ trong rg-demo. RBAC là <em>allow model</em>: cộng dồn các assignment; không có deny (trừ deny assignment đặc biệt — ngày 9).',
                ]
            },
            {
                h: 'Ba built-in role nền tảng', table: {
                    head: ['Role', 'Quản tài nguyên', 'Gán quyền cho người khác', 'Ghi chú'],
                    rows: [
                        ['Owner', '✓ toàn quyền', '✓', 'Cẩn thận khi cấp — full control'],
                        ['Contributor', '✓ toàn quyền', '✕', 'Hay bị nhầm là gán quyền được!'],
                        ['Reader', 'chỉ xem', '✕', 'Không đọc được secrets/keys'],
                    ],
                }, body: [
                    'Ngoài ra có role chuyên biệt: Virtual Machine Contributor (chỉ VM), Storage Blob Data Reader (đọc data blob — khác Reader quản lý!), User Access Administrator (chỉ gán quyền).',
                    '<strong>Control plane vs data plane</strong>: Reader trên storage account cho xem cấu hình account, KHÔNG cho đọc blob bên trong. Đọc blob cần role data plane như Storage Blob Data Reader.',
                ]
            },
            {
                h: 'Scope & kế thừa', body: [
                    'Quyền gán ở scope cha <strong>kế thừa xuống mọi scope con</strong>: gán Reader ở subscription → đọc được mọi RG và resource trong subscription. Không có chiều ngược lại.',
                    'Effective permissions = tổng hợp mọi assignment của user + các group user thuộc, ở scope đó và mọi scope cha. Portal: resource → Access control (IAM) → Check access để xem quyền thực tế của một user.',
                    '<strong>Least privilege</strong>: cấp role hẹp nhất, scope nhỏ nhất, đủ làm việc. Cần quyền tạm thời? PIM (P2) hoặc gán rồi thu hồi.',
                ]
            },
        ],
        commands: [
            { label: 'Gán Reader cho user ở RG', code: 'az role assignment create --assignee an@contoso.onmicrosoft.com \\\n  --role "Reader" --resource-group rg-demo' },
            { label: 'Xem assignment của RG', code: 'az role assignment list --resource-group rg-demo -o table' },
            { label: 'Liệt kê built-in roles', code: 'az role definition list --query "[?roleType==\'BuiltInRole\'].roleName" -o tsv' },
            { label: 'Thu hồi quyền', code: 'az role assignment delete --assignee an@contoso.onmicrosoft.com \\\n  --role "Reader" --resource-group rg-demo' },
        ],
        examTips: [
            'Contributor KHÔNG gán quyền được — cần Owner hoặc User Access Administrator.',
            'Reader trên storage account ≠ đọc được blob — cần Storage Blob Data Reader (data plane).',
            'Quyền kế thừa chỉ chảy xuống, không ngược lên.',
            'RBAC cộng dồn allow — user ở 2 group thì hưởng quyền cả 2.',
            'Check access (IAM) là chỗ xem effective permissions — đề có thể hỏi cách kiểm tra.',
        ],
        lab: {
            title: 'Gán quyền & kiểm chứng', steps: [
                'Gán Reader cho An ở rg-demo (IAM → Add role assignment).',
                'Đăng nhập bằng An: xem được VM trong rg-demo, thử xoá → bị chặn.',
                'Đổi thành Contributor: An tạo/xoá được tài nguyên, nhưng vào IAM gán quyền → bị chặn.',
                'Dùng Check access xem effective permissions của An trước/sau.',
                'Thu hồi assignment, xác nhận An mất quyền.',
            ]
        },
        links: [
            { label: 'RBAC overview', url: 'https://learn.microsoft.com/azure/role-based-access-control/overview' },
            { label: 'Built-in roles', url: 'https://learn.microsoft.com/azure/role-based-access-control/built-in-roles' },
            { label: 'Gán role bằng portal', url: 'https://learn.microsoft.com/azure/role-based-access-control/role-assignments-portal' },
        ],
    },
    {
        day: 9, phase: 1, type: 'lesson',
        title: 'RBAC nâng cao: custom role & deny assignment',
        summary: 'Built-in không vừa nhu cầu? Tự viết custom role JSON. Và hiểu deny assignment — lệnh cấm cứng thắng mọi allow.',
        goals: [
            'Đọc & viết custom role: Actions / NotActions / DataActions / AssignableScopes',
            'Hiểu NotActions KHÔNG phải deny — bẫy kinh điển',
            'Hiểu deny assignment và thứ tự ưu tiên deny > allow',
        ],
        sections: [
            {
                h: 'Khi nào cần custom role?', body: [
                    'Tình huống: nhân viên vận hành chỉ được <strong>restart VM</strong>, không được xoá/sửa. Reader thì thiếu (không restart được), Contributor thì thừa (xoá được). → Custom role "VM Restart Only".',
                    'Cách nhanh nhất: clone built-in role gần nhất rồi sửa. Portal: IAM → Add → Add custom role → Start from existing.',
                ]
            },
            {
                h: 'Cấu trúc custom role JSON', body: [
                    'Mỗi permission là chuỗi <code>Provider/loại/thao-tác</code>. Dấu * là wildcard. Phân biệt <strong>Actions</strong> (control plane — quản lý) vs <strong>DataActions</strong> (data plane — dữ liệu bên trong, vd đọc blob).',
                ]
            },
            {
                h: 'NotActions ≠ Deny — hiểu cho đúng', body: [
                    '<strong>NotActions</strong> chỉ là phép TRỪ trong chính role đó: Actions cho *, NotActions trừ delete → role này không có delete. NHƯNG nếu user được gán thêm role khác có delete (ở cùng scope hoặc scope cha) → user VẪN xoá được. NotActions không cấm gì cả — nó chỉ định nghĩa role.',
                    '<strong>Deny assignment</strong> mới là lệnh cấm thật: chặn hành động bất chấp mọi allow, kể cả Owner. Thường do Azure tạo (managed apps, blueprints) — bạn ít khi tự tạo trực tiếp. Thứ tự đánh giá: <strong>deny thắng allow</strong>.',
                ]
            },
            {
                h: 'AssignableScopes & giới hạn', body: [
                    'AssignableScopes: nơi role được phép đem gán (subscription hoặc management group). Role custom tạo ở subscription A không tự xuất hiện ở subscription B.',
                    'Giới hạn: 2000 custom role mỗi tenant (Azure cổ điển). Role custom không gán được ở root scope "/" trừ khi tạo qua API đặc biệt.',
                ]
            },
        ],
        commands: [
            { label: 'Custom role JSON — VM Restart Only', code: '{\n  "Name": "VM Restart Only",\n  "IsCustom": true,\n  "Description": "Chi duoc restart va xem VM",\n  "Actions": [\n    "Microsoft.Compute/virtualMachines/restart/action",\n    "Microsoft.Compute/virtualMachines/read",\n    "Microsoft.Resources/subscriptions/resourceGroups/read"\n  ],\n  "NotActions": [],\n  "DataActions": [],\n  "AssignableScopes": ["/subscriptions/<sub-id>"]\n}' },
            { label: 'Tạo custom role', code: 'az role definition create --role-definition @vm-restart-role.json' },
            { label: 'Clone role có sẵn để sửa', code: 'az role definition list --name "Virtual Machine Contributor" > vmc.json\n# sửa Name, IsCustom, Actions... rồi create' },
            { label: 'Xem deny assignments', code: 'az denyassignment list -o table' },
        ],
        examTips: [
            'NotActions chỉ trừ quyền trong role đó — role khác cấp thì vẫn làm được. Deny mới chặn tất cả.',
            'Actions = control plane; DataActions = data plane (đọc blob, gửi message...).',
            'Wildcard * trong Actions nghĩa là mọi thao tác của provider đó.',
            'Deny assignment thường do managed app tạo — không phải thứ admin tạo tay hằng ngày.',
            'Muốn biết user thực làm được gì: cộng mọi allow rồi trừ deny.',
        ],
        lab: {
            title: 'May đo custom role', steps: [
                'Export role Virtual Machine Contributor ra JSON.',
                'Sửa thành "VM Restart Only" như mẫu trên, tạo bằng az role definition create.',
                'Gán cho An ở rg-demo. Đăng nhập An: restart VM ✓, xoá VM ✕.',
                'Gán THÊM Contributor cho An → xoá lại được (chứng minh allow cộng dồn).',
                'Dọn: xoá assignment và custom role.',
            ]
        },
        links: [
            { label: 'Custom roles', url: 'https://learn.microsoft.com/azure/role-based-access-control/custom-roles' },
            { label: 'Role definitions structure', url: 'https://learn.microsoft.com/azure/role-based-access-control/role-definitions' },
            { label: 'Deny assignments', url: 'https://learn.microsoft.com/azure/role-based-access-control/deny-assignments' },
        ],
    }
);