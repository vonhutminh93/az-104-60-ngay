/* Giai đoạn 1 · Identity & Governance — phần B (Ngày 10–16) */
window.DAYS = window.DAYS || [];
window.DAYS.push(
    {
        day: 10, phase: 1, type: 'lesson',
        title: 'Management groups & subscriptions',
        summary: 'Công ty có hàng chục subscription? Gom thành cây management group để gán policy và RBAC một lần cho cả nhánh.',
        goals: [
            'Hiểu cây phân cấp: root → management group → subscription → RG → resource',
            'Nắm giới hạn: 6 tầng, 10.000 MG/tenant, 1 subscription thuộc 1 MG',
            'Hiểu kế thừa policy & RBAC theo cây, và chuyện move subscription',
        ],
        sections: [
            {
                h: 'Vấn đề quản nhiều subscription', body: [
                    'Doanh nghiệp thường tách subscription theo môi trường (prod/dev/test), phòng ban, hoặc giới hạn quota. 20 subscription = 20 lần gán policy, 20 lần gán RBAC nếu làm lẻ — và lần sau thêm subscription mới lại phải nhớ gán lại.',
                    '<strong>Management group</strong> là "thư mục" chứa subscription (và chứa MG con). Gán policy/RBAC ở MG → mọi subscription bên trong tự hưởng, subscription mới chuyển vào cũng tự hưởng.',
                ]
            },
            {
                h: 'Cấu trúc cây & giới hạn', body: [
                    '<strong>Root management group</strong>: mỗi tenant có đúng 1 root (ID = tenant ID), không xoá/move được. Mọi MG và subscription đều nằm dưới root. Global Admin có thể nâng quyền lên root để quản toàn tenant.',
                ], table: {
                    head: ['Giới hạn', 'Giá trị'],
                    rows: [
                        ['Số management group / tenant', '10.000'],
                        ['Độ sâu cây (không tính root & subscription)', '6 tầng'],
                        ['Số cha của 1 MG / subscription', 'đúng 1'],
                        ['Số con trực tiếp của root', '10.000'],
                    ],
                }
            },
            {
                h: 'Kế thừa: policy & RBAC chảy xuống', body: [
                    'Gán Azure Policy "chỉ cho tạo VM size B" ở MG Production → mọi subscription con bị áp. Gán Reader cho team Dev ở MG Non-Prod → team đọc được mọi subscription nhánh đó.',
                    'Kế thừa <strong>một chiều xuống</strong>. Gán ở subscription không ảnh hưởng MG cha hay subscription anh em.',
                    '<strong>Move subscription</strong> giữa các MG: cần quyền write trên subscription + quyền trên MG đích. Sau khi move, subscription hưởng kế thừa của nhánh mới, mất kế thừa nhánh cũ — quyền của user có thể đổi ngay!',
                ]
            },
            {
                h: 'Subscription — những điều cần nhớ', body: [
                    'Subscription = ranh giới thanh toán + ranh giới quota. Loại hay gặp: Pay-as-you-go, Free trial, Enterprise Agreement, CSP.',
                    'Chuyển subscription sang tenant khác (transfer ownership) là thao tác lớn: RBAC assignments bị XOÁ sạch (phải gán lại), một số tài nguyên không hỗ trợ chuyển. Đề có thể hỏi hệ quả này.',
                ]
            },
        ],
        commands: [
            { label: 'Tạo management group', code: 'az account management-group create --name mg-prod --display-name "Production"' },
            { label: 'Đưa subscription vào MG', code: 'az account management-group subscription add \\\n  --name mg-prod --subscription <sub-id>' },
            { label: 'Xem cây MG', code: 'az account management-group list -o table' },
            { label: 'Gán RBAC ở MG scope', code: 'az role assignment create --assignee an@contoso.onmicrosoft.com \\\n  --role Reader \\\n  --scope /providers/Microsoft.Management/managementGroups/mg-prod' },
        ],
        examTips: [
            'Cây sâu tối đa 6 tầng (không tính root và tầng subscription).',
            '1 subscription chỉ thuộc 1 MG tại 1 thời điểm.',
            'Kế thừa chảy xuống — gán ở subscription không ngược lên MG.',
            'Chuyển subscription sang tenant khác → mất toàn bộ RBAC assignment.',
            'Root MG có ID trùng tenant ID — không xoá được.',
        ],
        lab: {
            title: 'Dựng cây tổ chức', steps: [
                'Tạo MG "mg-prod" và "mg-nonprod" dưới root.',
                'Move subscription hiện tại vào mg-nonprod.',
                'Gán Reader cho user An ở mg-nonprod → kiểm tra An đọc được subscription.',
                'Gán policy built-in "Allowed locations" ở mg-nonprod, thử tạo tài nguyên ngoài region cho phép.',
                'Move subscription sang mg-prod → quan sát policy cũ không còn áp.',
            ]
        },
        links: [
            { label: 'Management groups overview', url: 'https://learn.microsoft.com/azure/governance/management-groups/overview' },
            { label: 'Organize resources', url: 'https://learn.microsoft.com/azure/cloud-adoption-framework/ready/azure-setup-guide/organize-resources' },
        ],
    },
    {
        day: 11, phase: 1, type: 'lesson',
        title: 'Resource groups: thùng chứa, move & vị trí metadata',
        summary: 'RG là thùng chứa bắt buộc của mọi tài nguyên. Hiểu location ≠ region tài nguyên, quy tắc move và rủi ro xoá cả nhóm.',
        goals: [
            'Nắm quy tắc: mọi resource thuộc đúng 1 RG, RG không lồng nhau',
            'Hiểu location của RG chỉ là nơi lưu metadata',
            'Nắm điều kiện move resource giữa RG/subscription/region',
            'Thiết kế RG theo vòng đời tài nguyên',
        ],
        sections: [
            {
                h: 'RG là gì?', body: [
                    '<strong>Resource group</strong> = container logic gom tài nguyên liên quan. Mọi tài nguyên Azure PHẢI nằm trong đúng 1 RG; RG không lồng nhau; resource có thể khác loại, khác region trong cùng RG.',
                    'Thiết kế theo <strong>vòng đời</strong>: những thứ cùng sinh cùng tử (app + DB + storage của cùng dự án) gom 1 RG — hết dự án xoá 1 phát sạch. Cũng có thể gom theo loại hoặc theo môi trường — miễn nhất quán.',
                    'RG là scope RBAC và policy phổ biến nhất: gán quyền team dự án ở RG của họ.',
                ]
            },
            {
                h: 'Location của RG = nơi lưu METADATA', body: [
                    'Điểm dễ hiểu nhầm nhất: RG chọn location Southeast Asia KHÔNG có nghĩa tài nguyên bên trong chạy ở Singapore. Location RG chỉ quyết định <strong>nơi lưu metadata</strong> (sổ sách: tên, tag, cấu hình deployment...).',
                    'Tài nguyên bên trong chọn region riêng thoải mái: RG ở Singapore chứa VM ở Japan East + storage ở West US — hợp lệ hoàn toàn. Ý nghĩa thực tế của location RG: tuân thủ quy định dữ liệu (metadata residency) và RG tạm không khả dụng nếu region đó sự cố (tài nguyên vẫn chạy, nhưng không sửa được qua RG).',
                ]
            },
            {
                h: 'Move tài nguyên', table: {
                    head: ['Kiểu move', 'Điều kiện chính'],
                    rows: [
                        ['Giữa 2 RG cùng subscription', 'Cả 2 RG bị khoá ghi trong lúc move; dịch vụ hỗ trợ move'],
                        ['Sang subscription khác (cùng tenant)', 'Cùng tenant; cả 2 sub phải active; một số dịch vụ không hỗ trợ'],
                        ['Sang region khác', 'Không phải move trực tiếp — dùng Azure Resource Mover hoặc tạo lại'],
                    ],
                }, body: [
                    'Trong lúc move, cả RG nguồn lẫn đích bị <strong>khoá thao tác ghi</strong> (không thêm/sửa/xoá được) — nhưng tài nguyên vẫn chạy bình thường. Move không đổi location của resource.',
                    'Một số tài nguyên dính ràng buộc (VM cùng availability set phải move chung, Recovery Services vault có backup item không move được...). Portal validate trước khi move.',
                ]
            },
            {
                h: 'Xoá RG — con dao hai lưỡi', body: [
                    '<strong>Xoá RG = xoá SẠCH mọi tài nguyên bên trong</strong>, không hỏi lại từng cái. Tiện khi dọn môi trường lab, thảm hoạ nếu nhầm RG production.',
                    'Phòng vệ: resource lock CanNotDelete trên RG production (ngày 13), tách RG prod/dev rõ ràng, RBAC hẹp trên RG prod.',
                ]
            },
        ],
        commands: [
            { label: 'Move resource sang RG khác', code: 'az resource move --destination-group rg-moi \\\n  --ids /subscriptions/<sub>/resourceGroups/rg-cu/providers/Microsoft.Compute/virtualMachines/vm1' },
            { label: 'Move sang subscription khác', code: 'az resource move --destination-group rg-moi \\\n  --destination-subscription-id <sub-dich> --ids <resource-id>' },
            { label: 'Liệt kê resource trong RG', code: 'az resource list --resource-group rg-demo -o table' },
            { label: 'Xoá cả RG (cẩn thận!)', code: 'az group delete --name rg-demo --yes --no-wait' },
        ],
        examTips: [
            'Location RG = nơi lưu metadata, KHÔNG phải region tài nguyên — bẫy quen.',
            'Move: cả RG nguồn và đích bị khoá ghi trong quá trình move.',
            'Xoá RG xoá hết bên trong — đề hỏi cách bảo vệ: lock CanNotDelete.',
            'Resource luôn thuộc đúng 1 RG; không có RG lồng RG.',
            'Move khác region cần Resource Mover — không phải lệnh move thường.',
        ],
        lab: {
            title: 'Move & vòng đời', steps: [
                'Tạo rg-cu và rg-moi ở 2 location khác nhau.',
                'Tạo storage account ở Japan East trong rg-cu (location RG Singapore).',
                'Move storage sang rg-moi — quan sát location resource không đổi.',
                'Thử tạo resource trong rg-cu ngay lúc đang move (nếu bắt được) → bị chặn.',
                'Xoá rg-cu — xác nhận mọi thứ bên trong biến mất.',
            ]
        },
        links: [
            { label: 'Resource groups overview', url: 'https://learn.microsoft.com/azure/azure-resource-manager/management/manage-resource-groups-portal' },
            { label: 'Move resources', url: 'https://learn.microsoft.com/azure/azure-resource-manager/management/move-resource-group-and-subscription' },
            { label: 'Azure Resource Mover', url: 'https://learn.microsoft.com/azure/resource-mover/overview' },
        ],
    },
    {
        day: 12, phase: 1, type: 'lesson',
        title: 'Azure Policy: luật chơi của tổ chức',
        summary: 'Policy kiểm soát THUỘC TÍNH tài nguyên (được tạo cái gì, cấu hình ra sao) — khác RBAC kiểm soát hành động người dùng.',
        goals: [
            'Phân biệt Policy vs RBAC rõ ràng',
            'Nắm các effect: Deny, Audit, Append, Modify, DeployIfNotExists',
            'Hiểu definition → initiative → assignment → remediation',
        ],
        sections: [
            {
                h: 'Policy vs RBAC', table: {
                    head: ['', 'RBAC', 'Azure Policy'],
                    rows: [
                        ['Câu hỏi', 'AI được làm hành động gì?', 'Tài nguyên được phép NHƯ THẾ NÀO?'],
                        ['Ví dụ', 'An được tạo VM trong rg-demo', 'VM tạo ra phải size B, phải có tag env'],
                        ['Thời điểm', 'Khi user gọi hành động', 'Khi tạo/sửa + quét định kỳ đồ đang chạy'],
                    ],
                }, body: [
                    'Kết hợp cả hai: RBAC cho An quyền tạo VM (Contributor), Policy chặn An tạo VM size đắt (Deny). An có quyền nhưng vẫn bị luật chặn — hai lớp độc lập.',
                ]
            },
            {
                h: 'Vòng đời policy', body: [
                    '<strong>1. Definition</strong>: luật viết bằng JSON — điều kiện (if) trên thuộc tính tài nguyên + effect (then). Có sẵn hàng trăm built-in definition.',
                    '<strong>2. Initiative</strong> (policy set): gom nhiều definition thành bộ luật (vd "Chuẩn công ty" = bắt tag + giới hạn region + giới hạn size). Gán 1 initiative thay vì gán lẻ 10 policy.',
                    '<strong>3. Assignment</strong>: gán definition/initiative vào scope (MG/sub/RG), có thể loại trừ (exclusion) scope con, có tham số (vd danh sách region cho phép).',
                    '<strong>4. Compliance & remediation</strong>: portal hiện % compliant; đồ vi phạm cũ sửa bằng <strong>remediation task</strong> (đặc biệt với DeployIfNotExists/Modify).',
                ]
            },
            {
                h: 'Các effect quan trọng', table: {
                    head: ['Effect', 'Hành vi', 'Tình huống dùng'],
                    rows: [
                        ['Deny', 'Chặn request ngay', 'Cấm tạo VM ngoài size/region cho phép'],
                        ['Audit', 'Cho qua + ghi nhận vi phạm', 'Muốn theo dõi trước khi siết'],
                        ['Append', 'Thêm trường vào request đang tạo/sửa', 'Tự thêm tag mặc định'],
                        ['Modify', 'Sửa/thêm/xoá tag & thuộc tính (cả đồ cũ)', 'Ép tag kế thừa từ RG xuống resource'],
                        ['DeployIfNotExists', 'Thiếu cấu hình → tự deploy bù', 'VM thiếu agent → tự cài qua extension'],
                        ['AuditIfNotExists', 'Audit nếu thiếu thứ liên quan', 'VM chưa bật backup → flag'],
                        ['Disabled', 'Tắt luật, không đánh giá', 'Tạm ngưng policy'],
                    ],
                }, body: [
                    'DeployIfNotExists cần <strong>managed identity</strong> cho assignment (để có quyền deploy thứ còn thiếu) + remediation task cho đồ cũ. Đây là cặp hay ra đề.',
                    'Policy đánh giá lúc tạo/sửa VÀ quét chu kỳ (~24h) — đồ đang chạy cũng bị soi compliance.',
                ]
            },
        ],
        commands: [
            { label: 'Gán built-in policy (allowed locations)', code: 'az policy assignment create --name "chi-cho-phep-dna" \\\n  --policy "e56962a6-4747-49cd-b67b-bf8b01975c4c" \\\n  --params \'{"listOfAllowedLocations":{"value":["southeastasia","eastasia"]}}\' \\\n  --resource-group rg-demo' },
            { label: 'Xem trạng thái compliance', code: 'az policy state list --resource-group rg-demo -o table' },
            { label: 'Liệt kê built-in definitions', code: 'az policy definition list --query "[?policyType==\'BuiltIn\'].displayName" -o tsv | head -20' },
            { label: 'Tạo remediation task', code: 'az policy remediation create --name sua-do-cu \\\n  --policy-assignment <assignment-id> --resource-group rg-demo' },
        ],
        examTips: [
            'Chặn tạo tài nguyên sai chuẩn → Deny. Chỉ ghi nhận → Audit.',
            'DeployIfNotExists cần managed identity + remediation cho đồ cũ.',
            'Ép tag từ RG xuống resource → Modify (Append chỉ作用于 lúc tạo/sửa request).',
            'Initiative = nhóm nhiều definition — gán một lần.',
            'Policy quét định kỳ cả đồ đang chạy — không chỉ lúc tạo.',
        ],
        lab: {
            title: 'Chặn VM sai luật', steps: [
                'Gán built-in "Allowed locations" cho rg-demo, chỉ cho southeastasia.',
                'Thử tạo storage ở westus trong rg-demo → bị Deny, đọc error message.',
                'Gán "Require a tag on resources" (audit) → tạo resource không tag → xem compliance.',
                'Tạo initiative gom 2 policy trên, gán thay vì gán lẻ.',
                'Xem Compliance dashboard trong portal Azure Policy.',
            ]
        },
        links: [
            { label: 'Azure Policy overview', url: 'https://learn.microsoft.com/azure/governance/policy/overview' },
            { label: 'Policy effects', url: 'https://learn.microsoft.com/azure/governance/policy/concepts/effects' },
            { label: 'Remediation', url: 'https://learn.microsoft.com/azure/governance/policy/how-to/remediate-resources' },
        ],
    },
    {
        day: 13, phase: 1, type: 'lesson',
        title: 'Resource locks & tags',
        summary: 'Lock chống xoá/sửa nhầm (thắng cả Owner); tag dán nhãn để lọc, tính tiền, tự động hoá. Nhớ cặp đối lập: lock kế thừa, tag thì không.',
        goals: [
            'Phân biệt CanNotDelete vs ReadOnly chính xác từng thao tác',
            'Hiểu lock kế thừa từ RG/sub và cách gỡ',
            'Dùng tag cho lọc, hoá đơn, automation; biết tag không tự kế thừa',
        ],
        sections: [
            {
                h: 'Resource locks — khoá chống tay nhanh', body: [
                    'Quyền Owner không ngăn được thao tác nhầm. Lock là lớp bảo vệ độc lập với RBAC: <strong>áp cho mọi user kể cả Owner</strong>.',
                ], table: {
                    head: ['Loại lock', 'Đọc', 'Sửa', 'Xoá', 'Ghi chú'],
                    rows: [
                        ['CanNotDelete (Delete)', '✓', '✓', '✕', 'Khoá đúng nút nguy hiểm nhất'],
                        ['ReadOnly', '✓', '✕', '✕', 'Chặn MỌI thao tác ghi — kể cả thêm ổ đĩa, restart, list keys!'],
                    ],
                }, body: [
                    '<strong>ReadOnly tinh vi hơn vẻ ngoài</strong>: nó chặn mọi request dạng ghi/POST — thêm data disk cho VM bị chặn, lấy access key storage cũng bị chặn (list keys là POST). Đề rất thích bẫy này.',
                    'Lock đặt ở subscription/RG <strong>kế thừa xuống mọi resource con</strong>. Resource có lock riêng + lock kế thừa → cả hai cùng áp (cái nghiêm hơn thắng).',
                    'Muốn xoá/sửa resource bị lock: phải GỠ lock trước. Gỡ lock cần quyền <code>Microsoft.Authorization/locks/*</code> (Owner/User Access Administrator có; Contributor KHÔNG có quyền quản locks).',
                ]
            },
            {
                h: 'Tags — nhãn key:value', body: [
                    'Tag = cặp tên:giá trị dán lên resource/RG/subscription (không phải mọi loại đều hỗ trợ). Ví dụ: <code>env=prod</code>, <code>team=web</code>, <code>cost-center=123</code>.',
                    'Công dụng: <strong>lọc</strong> (hiện mọi đồ env=prod), <strong>hoá đơn</strong> (cost analysis group theo tag), <strong>automation</strong> (runbook tắt máy tag env=dev cuối tuần), <strong>governance</strong> (policy bắt buộc có tag).',
                    'Giới hạn: 50 tag/resource, tên ≤ 512 ký tự (storage: 128), giá trị ≤ 256. Tag KHÔNG chứa dữ liệu nhạy cảm — tag có thể lộ trong báo cáo.',
                ]
            },
            {
                h: 'Tag KHÔNG tự kế thừa — cặp đối lập với lock', body: [
                    'Dán tag ở RG → resource bên trong KHÔNG tự có tag đó. Muốn "kế thừa": dùng <strong>Azure Policy effect Modify</strong> (hoặc Append lúc tạo) copy tag từ RG xuống resource + remediation cho đồ cũ.',
                    'Ghi nhớ cặp đối lập hay ra đề: <strong>lock kế thừa ✓ — tag kế thừa ✗</strong>.',
                ]
            },
        ],
        commands: [
            { label: 'Tạo lock CanNotDelete trên RG', code: 'az lock create --name khoa-chong-xoa --lock-type CanNotDelete \\\n  --resource-group rg-prod' },
            { label: 'Tạo lock ReadOnly trên 1 resource', code: 'az lock create --name khoa-doc --lock-type ReadOnly \\\n  --resource-group rg-prod --resource-name vm1 \\\n  --resource-type Microsoft.Compute/virtualMachines' },
            { label: 'Gỡ lock', code: 'az lock delete --name khoa-chong-xoa --resource-group rg-prod' },
            { label: 'Gắn tag', code: 'az resource tag --tags env=prod team=web --ids <resource-id>' },
            { label: 'Lọc theo tag', code: 'az resource list --tag env=prod -o table' },
        ],
        examTips: [
            'ReadOnly chặn cả thao tác tưởng vô hại: thêm đĩa, list storage keys.',
            'Lock kế thừa xuống; tag KHÔNG kế thừa — dùng Policy Modify để copy tag.',
            'Contributor không gỡ được lock — cần quyền Microsoft.Authorization/locks/*.',
            'Muốn xoá resource bị lock: gỡ lock trước, xoá sau — không có cách "xoá luôn".',
            '50 tag mỗi resource — con số giới hạn hay hỏi.',
        ],
        lab: {
            title: 'Khoá & dán nhãn', steps: [
                'Đặt CanNotDelete trên rg-prod. Thử xoá RG → bị chặn; thử sửa resource → được.',
                'Đổi thành ReadOnly. Thử restart VM → bị chặn (thao tác ghi!).',
                'Gỡ lock bằng account Contributor → thất bại; bằng Owner → được.',
                'Gắn tag env=dev cho 2 VM, dùng cost analysis group theo tag.',
                'Tạo policy Modify copy tag từ RG xuống resource, chạy remediation.',
            ]
        },
        links: [
            { label: 'Resource locks', url: 'https://learn.microsoft.com/azure/azure-resource-manager/management/lock-resources' },
            { label: 'Tag resources', url: 'https://learn.microsoft.com/azure/azure-resource-manager/management/tag-resources' },
            { label: 'Tag inheritance bằng policy', url: 'https://learn.microsoft.com/azure/azure-resource-manager/management/tag-policy' },
        ],
    },
    {
        day: 14, phase: 1, type: 'lesson',
        title: 'Cost management: budget, alert & Azure Advisor',
        summary: 'Cloud tính tiền theo giờ chạy — quên tắt máy là tiền bay. Budget đặt ngưỡng cảnh báo, Advisor khuyên cách tiết kiệm.',
        goals: [
            'Tạo budget + alert theo % chi tiêu (actual & forecast)',
            'Hiểu budget KHÔNG tự chặn chi tiêu',
            'Đọc khuyến nghị Azure Advisor 5 mảng, đặc biệt Cost',
            'Biết các cách giảm chi phí: reserved, spot, auto-shutdown',
        ],
        sections: [
            {
                h: 'Vì sao hoá đơn tăng?', body: [
                    'Azure tính tiền <strong>theo thời gian tài nguyên tồn tại/chạy</strong>, không theo mức bạn dùng. VM chạy 24/7 không ai đụng vẫn tính đủ tiền giờ. Disk của VM đã deallocate vẫn tính tiền lưu trữ.',
                    'Yếu tố ảnh hưởng giá: loại tài nguyên, region (mỗi region giá khác), tier, và lưu lượng mạng (inbound miễn phí, outbound tính tiền sau ngưỡng).',
                ]
            },
            {
                h: 'Budget & alert', body: [
                    'Cost Management → Budgets → tạo budget theo scope (subscription/RG/MG), số tiền ngưỡng (vd $50/tháng), chu kỳ (monthly/quarterly/annual).',
                    'Alert theo % budget: vd 50% (sớm), 80% (cảnh báo), 100% (chạm trần), 110% (vượt). Hai kiểu điều kiện: <strong>Actual</strong> (chi phí thực đã chạm) và <strong>Forecast</strong> (dự báo cuối kỳ sẽ chạm — báo sớm hơn).',
                    'Alert gửi qua email/action group. <strong>Budget KHÔNG phải cái phanh</strong>: vượt 100% tài nguyên vẫn chạy, tiền vẫn tính. Muốn hành động thật: alert → action group → automation runbook tắt máy / webhook.',
                ]
            },
            {
                h: 'Azure Advisor — ông thầy chấm hệ thống', table: {
                    head: ['Mảng', 'Ví dụ khuyến nghị'],
                    rows: [
                        ['Cost', 'VM CPU < 5% suốt 2 tuần → tắt/giảm size; mua reserved instance'],
                        ['Security', 'MFA chưa bật cho admin; storage mở public'],
                        ['Reliability', 'VM single instance → chuyển availability zone/set'],
                        ['Performance', 'Disk bị throttle → nâng tier'],
                        ['Operational Excellence', 'Subscription sắp hết hạn; cấu hình backup thiếu'],
                    ],
                }, body: [
                    'Advisor miễn phí, quét liên tục, khuyến nghị cá nhân hoá theo tài nguyên của bạn. Admin tốt có thói quen đọc Advisor hằng tuần.',
                ]
            },
            {
                h: 'Các đòn tiết kiệm chính', body: [
                    '<strong>Reserved instances</strong>: cam kết 1–3 năm, giảm tới ~72% so pay-as-you-go. <strong>Spot VM</strong>: dùng công suất dư, rẻ tới 90% nhưng có thể bị thu hồi bất cứ lúc nào (chỉ cho việc chịu gián đoạn). <strong>Auto-shutdown</strong>: VM dev hẹn giờ tắt mỗi tối. <strong>Deallocate</strong> (Stop trong portal) mới ngừng tính tiền compute — shutdown từ trong OS vẫn tính!',
                ]
            },
        ],
        commands: [
            { label: 'Xem chi phí tháng (CLI extension)', code: 'az costmanagement query --type ActualCost \\\n  --timeframe MonthToDate --scope subscriptions/<sub-id>' },
            { label: 'Deallocate VM (ngừng tính tiền compute)', code: 'az vm deallocate --resource-group rg-demo --name vm1' },
            { label: 'Hẹn giờ tắt VM dev', code: 'az vm auto-shutdown --resource-group rg-dev --name vm-dev --time 1900' },
        ],
        examTips: [
            'Budget alert không chặn chi tiêu — vượt trần tiền vẫn tính.',
            'Actual vs Forecast: forecast cảnh báo TRƯỚC khi chạm ngưỡng.',
            'Shutdown trong OS ≠ deallocate — chỉ deallocate mới ngừng tính tiền compute.',
            'Spot VM rẻ nhưng bị thu hồi bất kỳ lúc nào — không cho workload quan trọng.',
            'Advisor có 5 mảng: Cost, Security, Reliability, Performance, Operational Excellence.',
        ],
        lab: {
            title: 'Đặt budget & nghe Advisor', steps: [
                'Cost Management → tạo budget $10/tháng cho subscription.',
                'Thêm alert 80% Actual + 100% Forecast, gửi email của bạn.',
                'Mở Azure Advisor → đọc từng khuyến nghị (tài khoản mới có thể ít).',
                'Tạo VM dev, bật auto-shutdown 19:00.',
                'Deallocate VM và xem cost analysis ngày hôm sau.',
            ]
        },
        links: [
            { label: 'Cost Management overview', url: 'https://learn.microsoft.com/azure/cost-management-billing/costs/' },
            { label: 'Budgets', url: 'https://learn.microsoft.com/azure/cost-management-billing/costs/tutorial-acm-create-budgets' },
            { label: 'Azure Advisor', url: 'https://learn.microsoft.com/azure/advisor/advisor-overview' },
        ],
    },
    {
        day: 15, phase: 1, type: 'quiz',
        title: '🔁 Quiz: Chốt Governance (ngày 8–14)',
        summary: '5 câu RBAC, Policy, Locks, Cost — những bẫy hay gặp nhất của mảng 20–25% đề thi.',
        goals: ['Củng cố ngày 8–14', 'Nhớ chính xác các cặp dễ nhầm: NotActions/Deny, lock/tag kế thừa, budget/phanh'],
        sections: [],
        quiz: [
            {
                q: 'An có role Contributor trên rg-demo. An gán quyền Reader cho Bình được không?',
                opts: ['Được — Contributor là full quyền', 'KHÔNG — cần Owner hoặc User Access Administrator', 'Được nếu Bình là guest'],
                ok: 1, why: 'Contributor quản tài nguyên nhưng KHÔNG quản quyền. Gán quyền cần Owner hoặc User Access Administrator.'
            },
            {
                q: 'Công ty muốn CHẶN tạo VM ngoài size cho phép. Dùng policy effect nào?',
                opts: ['Audit', 'Deny', 'Append'],
                ok: 1, why: 'Deny chặn request ngay lúc tạo. Audit chỉ ghi nhận vi phạm, không chặn.'
            },
            {
                q: 'Lock nào cho phép SỬA tài nguyên nhưng CẤM xoá?',
                opts: ['ReadOnly', 'CanNotDelete', 'Deny assignment'],
                ok: 1, why: 'CanNotDelete = đọc ✓ sửa ✓ xoá ✕. ReadOnly chặn mọi thao tác ghi (kể cả thêm ổ đĩa).'
            },
            {
                q: 'Dán tag cost-center=123 ở resource group. VM bên trong tự có tag đó?',
                opts: ['Có — tag kế thừa như lock', 'KHÔNG — phải dùng Azure Policy để copy xuống', 'Có nếu VM cùng region với RG'],
                ok: 1, why: 'Tag không tự kế thừa. Dùng policy Modify/Append + remediation. Lock mới kế thừa.'
            },
            {
                q: 'Chi tiêu vượt 100% budget. Azure tự động làm gì?',
                opts: ['Tắt hết VM để ngừng tính tiền', 'Chỉ gửi alert — tài nguyên vẫn chạy', 'Khoá subscription'],
                ok: 1, why: 'Budget là chuông báo, không phải cái phanh. Muốn tự tắt máy: alert → action group → runbook.'
            },
        ],
        commands: [], examTips: [], links: [],
    },
    {
        day: 16, phase: 1, type: 'lab',
        title: 'Lab tổng hợp: công ty Contoso dựng nền governance',
        summary: 'Ghép mọi mảnh ngày 4–15 vào một kịch bản công ty: tenant, nhóm động, RBAC theo scope, policy chuẩn, lock production, budget.',
        goals: [
            'Thiết kế governance end-to-end cho công ty giả định',
            'Thực hành chuỗi: Entra → MG → RBAC → Policy → Lock → Budget',
            'Tự kiểm tra bằng checklist cuối bài',
        ],
        sections: [
            {
                h: 'Kịch bản công ty Contoso', body: [
                    'Contoso có 2 môi trường: <strong>Production</strong> và <strong>Dev</strong> (2 subscription). Team Web vận hành app production; team Dev tự do thử nghiệm nhưng không được đốt tiền. Đối tác bên ngoài cần đọc báo cáo trong storage.',
                    'Yêu cầu: (1) nhân sự CNTT tự vào nhóm; (2) team Web chỉ restart được VM prod, không xoá; (3) mọi tài nguyên phải có tag env; (4) prod không được xoá nhầm; (5) dev giới hạn region + budget $20/tháng; (6) đối tác chỉ đọc đúng container báo cáo.',
                ]
            },
            {
                h: 'Bản đồ giải pháp', table: {
                    head: ['Yêu cầu', 'Mảnh ghép', 'Ngày học'],
                    rows: [
                        ['Nhân sự CNTT tự vào nhóm', 'Dynamic group rule department', '5'],
                        ['Team Web chỉ restart VM prod', 'Custom role "VM Restart Only" gán ở RG prod', '8–9'],
                        ['Bắt buộc tag env', 'Policy Modify + remediation', '12–13'],
                        ['Chống xoá prod', 'Lock CanNotDelete trên RG prod', '13'],
                        ['Dev giới hạn region', 'Policy Allowed locations ở MG dev', '10, 12'],
                        ['Dev giới hạn tiền', 'Budget $20 + alert 80%', '14'],
                        ['Đối tác đọc báo cáo', 'Guest B2B + Storage Blob Data Reader scope container', '4, 8'],
                    ],
                }
            },
            {
                h: 'Checklist tự kiểm', body: [
                    '☐ User mới phòng CNTT tự xuất hiện trong nhóm CNTT?',
                    '☐ Thành viên team Web restart được VM prod nhưng nút Delete bị chặn?',
                    '☐ Tạo resource không tag → bị policy sửa/gắn tag tự động?',
                    '☐ Xoá RG prod → bị lock chặn, kể cả bằng Owner?',
                    '☐ Tạo tài nguyên dev ngoài region cho phép → bị Deny?',
                    '☐ Budget dev hiện alert khi chạm 80%?',
                    '☐ Guest chỉ đọc được container báo cáo, không thấy container khác?',
                ]
            },
        ],
        commands: [
            { label: 'Chuỗi dựng nhanh (tham khảo)', code: '# 1. Nhom dong\naz ad group create --display-name CNTT --mail-nickname cntt\n# 2. Cay MG\naz account management-group create --name mg-contoso\n# 3. Custom role + gan (xem ngay 9)\n# 4. Policy bat tag (xem ngay 12-13)\n# 5. Lock prod\naz lock create --name prod-guard --lock-type CanNotDelete -g rg-prod\n# 6. Budget (portal Cost Management)' },
        ],
        examTips: [
            'Case study trong đề chính là dạng kịch bản này — tập đọc yêu cầu → chọn mảnh ghép.',
            'Để ý scope: cùng một yêu cầu nhưng gán sai scope là sai đáp án.',
            'Guest + data plane role (Storage Blob Data Reader) là combo đối tác kinh điển.',
        ],
        lab: {
            title: 'Dựng Contoso end-to-end', steps: [
                'Làm lần lượt 7 yêu cầu trong bảng bản đồ giải pháp.',
                'Với mỗi yêu cầu: đăng nhập bằng user bị ảnh hưởng để KIỂM CHỨNG (không chỉ cấu hình).',
                'Chạy checklist tự kiểm — mục nào fail thì mở lại ngày tương ứng.',
                'Dọn dẹp: xoá lock trước, xoá RG sau, gỡ policy assignment.',
            ]
        },
        links: [
            { label: 'Cloud Adoption Framework — governance', url: 'https://learn.microsoft.com/azure/cloud-adoption-framework/govern/' },
            { label: 'AZ-104 labs chính chủ (GitHub)', url: 'https://github.com/MicrosoftLearning/AZ-104-MicrosoftAzureAdministrator' },
        ],
    }
);