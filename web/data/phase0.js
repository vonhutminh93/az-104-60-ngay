/* Giai đoạn 0 · Khởi động (Ngày 1–3) */
window.DAYS = window.DAYS || [];
window.DAYS.push(
    {
        day: 1, phase: 0, type: 'lesson',
        title: 'AZ-104 là gì? Bản đồ 5 domain & lộ trình 60 ngày',
        summary: 'Hiểu cấu trúc đề thi, trọng số từng mảng, điểm đậu và cách gia hạn chứng chỉ — trước khi bắt tay vào học.',
        goals: [
            'Nắm 5 mảng kiến thức (skills measured) và trọng số của từng mảng',
            'Biết điều kiện đậu: 700/1000 điểm, ~55 câu, 100 phút',
            'Hiểu chứng chỉ associate hết hạn hàng năm và cách renew miễn phí',
            'Có lộ trình 60 ngày bám sát đề thi để học không lan man',
        ],
        sections: [
            {
                h: 'Chứng chỉ Azure Administrator Associate', body: [
                    'AZ-104 là bài thi duy nhất để đạt chứng chỉ <strong>Microsoft Certified: Azure Administrator Associate</strong>. Đây là chứng chỉ hạng associate (chuyên viên), dành cho người quản trị hạ tầng Azure: mạng, storage, compute, danh tính và giám sát.',
                    'Vai trò Azure Administrator thường làm việc trong team lớn, phối hợp với các vai trò khác về security, database, DevOps. Đề thi yêu cầu bạn quen với: hệ điều hành, mạng, ảo hoá, PowerShell, Azure CLI, portal, ARM/Bicep và Microsoft Entra ID.',
                ]
            },
            {
                h: '5 mảng kiến thức & trọng số (cập nhật 17/04/2026)', table: {
                    head: ['Mảng', 'Trọng số', 'Nội dung chính'],
                    rows: [
                        ['Manage Azure identities and governance', '20–25%', 'Entra ID, RBAC, Policy, locks, tags, cost'],
                        ['Implement and manage storage', '15–20%', 'Storage account, SAS, Files, Blob, tiers'],
                        ['Deploy and manage Azure compute resources', '20–25%', 'ARM/Bicep, VM, VMSS, containers, App Service'],
                        ['Implement and manage virtual networking', '15–20%', 'VNet, NSG, peering, DNS, load balancing'],
                        ['Monitor and maintain Azure resources', '10–15%', 'Azure Monitor, alerts, Backup, Site Recovery'],
                    ],
                }
            },
            {
                h: 'Thông tin phòng thi', body: [
                    'Điểm đậu: <strong>700/1000</strong> (điểm scale, không phải % câu đúng). Khoảng 40–60 câu trong ~100 phút, có thể có case study. Câu hỏi gồm: trắc nghiệm, kéo thả, đúng/sai, chọn đáp án theo tình huống.',
                    'Được dùng Microsoft Learn trong lúc thi (open book có giới hạn — không được search toàn web). Làm quen <a href="https://aka.ms/examdemo" target="_blank">exam sandbox</a> trước ngày thi.',
                    'Chứng chỉ associate <strong>hết hạn sau 1 năm</strong>. Gia hạn miễn phí bằng bài assessment online trên Microsoft Learn, mở từ 6 tháng trước ngày hết hạn.',
                ]
            },
        ],
        commands: [],
        examTips: [
            'Identity & Governance + Compute chiếm tới ~50% đề — ưu tiên học kỹ 2 mảng này trước.',
            'Điểm 700 là điểm scale — đừng quy đổi thành "đúng 70% câu".',
            'Renew miễn phí hằng năm: đặt lịch nhắc trước ngày hết hạn 2 tháng.',
        ],
        lab: {
            title: 'Khám phá trước khi học', steps: [
                'Mở study guide chính thức, đọc lướt toàn bộ mục Skills measured.',
                'Làm thử Practice Assessment lần đầu (điểm thấp cũng không sao — để biết vạch xuất phát).',
                'Tạo tài khoản Azure free (credit $200/30 ngày) nếu chưa có.',
                'Ghi 5 mục tiêu cá nhân cho 60 ngày tới vào sổ học.',
            ]
        },
        links: [
            { label: 'Study guide AZ-104 (chính thức)', url: 'https://learn.microsoft.com/credentials/certifications/resources/study-guides/az-104' },
            { label: 'Practice Assessment', url: 'https://aka.ms/AZ104-PA' },
            { label: 'Exam sandbox', url: 'https://aka.ms/examdemo' },
        ],
    },
    {
        day: 2, phase: 0, type: 'lesson',
        title: 'Cloud cơ bản: IaaS, PaaS, SaaS & region, AZ',
        summary: 'Phân biệt 3 mô hình dịch vụ, hiểu hạ tầng vật lý của Azure (region, availability zone) — nền tảng để hiểu mọi dịch vụ phía sau.',
        goals: [
            'Phân biệt IaaS / PaaS / SaaS theo mức trách nhiệm quản lý',
            'Hiểu region, availability zone, geography và vì sao cần ≥ 2 AZ',
            'Nắm mô hình tính tiền pay-as-you-go và các cách tiết kiệm',
        ],
        sections: [
            {
                h: 'Cloud là gì?', body: [
                    'Cloud = thuê tài nguyên máy tính (server, storage, mạng, database...) qua internet, <strong>dùng tới đâu trả tiền tới đó</strong> (pay-as-you-go / consumption-based). Bạn không mua phần cứng, không xây phòng máy — Microsoft vận hành phần đó.',
                    'Lợi ích chính: độ sẵn sàng cao (high availability), khả năng mở rộng (scalability: scale up = máy mạnh hơn, scale out = thêm máy), độ đàn hồi (elasticity: tự tăng giảm theo tải), tin cậy (geo-distribution), và mô hình chi phí chuyển từ CapEx (mua đứt) sang OpEx (trả theo dùng).',
                ]
            },
            {
                h: 'Ba mô hình dịch vụ — ai quản gì?', table: {
                    head: ['Tầng', 'Bạn quản', 'Microsoft quản', 'Ví dụ Azure'],
                    rows: [
                        ['IaaS', 'OS, runtime, app, data', 'Phần cứng, mạng vật lý, ảo hoá', 'Virtual Machines, VNet, Disk'],
                        ['PaaS', 'App + data', 'OS, runtime, middleware, phần cứng', 'App Service, Azure SQL, Functions'],
                        ['SaaS', 'Cấu hình & sử dụng', 'Toàn bộ stack', 'Microsoft 365, Dynamics'],
                    ],
                }, body: [
                    '<strong>Shared responsibility model</strong>: càng lên cao (SaaS), Microsoft gánh càng nhiều. Nhưng có thứ luôn thuộc về bạn ở mọi mô hình: <strong>dữ liệu, thiết bị đầu cuối, tài khoản và quyền truy cập</strong>.',
                    'IaaS cho bạn kiểm soát nhiều nhất (cài OS, vá lỗi, cấu hình mạng) — đổi lại tốn công vận hành nhất. PaaS bỏ gánh OS/runtime — bạn chỉ mang code. SaaS dùng luôn phần mềm hoàn chỉnh.',
                ]
            },
            {
                h: 'Hạ tầng vật lý: region & availability zone', body: [
                    '<strong>Region</strong> = một khu vực địa lý chứa cụm datacenter (vd Southeast Asia = Singapore, Japan East = Tokyo). Chọn region gần người dùng để giảm độ trễ, hoặc theo yêu cầu pháp lý về dữ liệu (data residency).',
                    '<strong>Availability Zone (AZ)</strong> = datacenter độc lập trong 1 region: điện, mạng, làm mát riêng. Region hỗ trợ AZ có <strong>tối thiểu 3 zone</strong>. Đặt tài nguyên ở ≥ 2 zone → một zone sự cố, hệ thống vẫn chạy (SLA VM 99.99% khi chạy ≥ 2 instance khác zone).',
                    '<strong>Region pair</strong>: mỗi region ghép với 1 region cách xa ≥ 300 dặm để disaster recovery (vd Southeast Asia ↔ East Asia). Microsoft ưu tiên khôi phục ít nhất 1 region trong cặp khi có sự cố diện rộng.',
                ]
            },
            {
                h: 'Subscription & giới hạn tài nguyên', body: [
                    'Mọi tài nguyên Azure thuộc về một <strong>subscription</strong> — đơn vị tính tiền và ranh giới giới hạn (quota). Một tenant có thể có nhiều subscription (prod/dev/test tách riêng để tách hoá đơn và quota).',
                    'Hierarchy đầy đủ: Management group → Subscription → Resource group → Resource. Ngày 10–11 sẽ đào sâu.',
                ]
            },
        ],
        commands: [
            { label: 'Liệt kê region', code: 'az account list-locations --query "[].{ten:name,tenDayDu:displayName}" -o table' },
            { label: 'Xem subscription hiện tại', code: 'az account show -o table' },
        ],
        examTips: [
            'Câu hỏi "ai chịu trách nhiệm vá OS?" → IaaS: bạn; PaaS/SaaS: Microsoft.',
            'SLA VM 99.99% yêu cầu ≥ 2 instance ở ≥ 2 availability zone (không phải availability set).',
            'Dữ liệu và quyền truy cập LUÔN là trách nhiệm của bạn — mọi mô hình.',
            'Region pair cách nhau ≥ 300 dặm — con số hay xuất hiện trong đề.',
        ],
        lab: {
            title: 'Khám phá region & AZ', steps: [
                'Chạy lệnh az account list-locations trong Cloud Shell.',
                'Mở portal → tạo thử VM (đừng bấm Create) → xem dropdown Region và Availability options.',
                'Đọc trang Azure geographies để xem region pair của Southeast Asia.',
            ]
        },
        links: [
            { label: 'Azure regions & geographies', url: 'https://azure.microsoft.com/explore/global-infrastructure/geographies/' },
            { label: 'Shared responsibility model', url: 'https://learn.microsoft.com/azure/security/fundamentals/shared-responsibility' },
            { label: 'IaaS vs PaaS vs SaaS', url: 'https://learn.microsoft.com/training/modules/describe-cloud-service-types/' },
        ],
    },
    {
        day: 3, phase: 0, type: 'lesson',
        title: 'Bộ công cụ admin: Portal, Cloud Shell, CLI, PowerShell, Bicep',
        summary: 'Cùng một việc — tạo resource group — làm bằng 4 cách. Biết khi nào dùng công cụ nào là kỹ năng nền của admin.',
        goals: [
            'Dùng thành thạo Azure Portal và Cloud Shell',
            'Viết được lệnh az CLI và cmdlet PowerShell cơ bản',
            'Hiểu vai trò của ARM template / Bicep (infrastructure as code)',
        ],
        sections: [
            {
                h: 'Bốn công cụ — bốn phong cách', table: {
                    head: ['Công cụ', 'Kiểu làm', 'Hợp khi', 'Điểm yếu'],
                    rows: [
                        ['Azure Portal', 'Giao diện web, bấm chuột', 'Học, khám phá, việc một lần', 'Chậm khi làm hàng loạt, không lặp lại được'],
                        ['Cloud Shell', 'Terminal trong trình duyệt (shell.azure.com)', 'Gõ lệnh mọi lúc mọi nơi, khỏi cài đặt', 'Session timeout, cần storage account mount'],
                        ['Azure CLI (az)', 'Lệnh cross-platform', 'Script tự động, làm nhanh, CI/CD', 'Phải nhớ cú pháp'],
                        ['Azure PowerShell', 'Cmdlet Verb-Noun', 'Dân Windows, script phức tạp', 'Cú pháp dài hơn CLI'],
                        ['Bicep / ARM', 'File code khai báo hạ tầng', 'Hạ tầng chuẩn, lặp lại, version control', 'Học curve ban đầu'],
                    ],
                }
            },
            {
                h: 'Cùng một việc: tạo resource group rg-demo', body: [
                    '<strong>Portal:</strong> search "Resource groups" → Create → chọn subscription, tên rg-demo, region Southeast Asia → Review + create.',
                    '<strong>Cloud Shell:</strong> bấm icon terminal góc phải portal (hoặc shell.azure.com). Có sẵn cả az CLI lẫn PowerShell — chuyển bằng dropdown Bash/PowerShell. Đăng nhập sẵn theo session portal, có chỗ lưu file ($HOME mount vào Azure Files).',
                ]
            },
            {
                h: 'ARM template & Bicep — hạ tầng là code', body: [
                    'ARM template = file JSON khai báo tài nguyên (declarative): bạn mô tả <em>trạng thái mong muốn</em>, Azure lo cách tạo. Bicep là ngôn ngữ mới gọn hơn, compile ra ARM JSON — Microsoft khuyến khích dùng Bicep.',
                    'Lợi thế: deploy 100 lần ra 100 môi trường y hệt (idempotent), lưu git để review thay đổi, xoá môi trường bằng 1 lệnh. Ngày 28–29 sẽ học sâu.',
                ]
            },
        ],
        commands: [
            { label: 'CLI — tạo resource group', code: 'az group create --name rg-demo --location southeastasia' },
            { label: 'CLI — liệt kê & xoá', code: 'az group list -o table\naz group delete --name rg-demo --yes --no-wait' },
            { label: 'PowerShell — tạo resource group', code: 'New-AzResourceGroup -Name rg-demo -Location southeastasia' },
            { label: 'PowerShell — liệt kê & xoá', code: 'Get-AzResourceGroup | Format-Table\nRemove-AzResourceGroup -Name rg-demo -Force' },
            { label: 'Bicep — file rg.bicep', code: "resource rg 'Microsoft.Resources/resourceGroups@2021-04-01' = {\n  name: 'rg-demo'\n  location: 'southeastasia'\n}" },
            { label: 'Deploy Bicep bằng CLI', code: 'az deployment sub create --location southeastasia --template-file rg.bicep' },
        ],
        examTips: [
            'Đề cho đoạn lệnh az/PowerShell và hỏi "lệnh này làm gì" — đọc kỹ tham số.',
            'Cloud Shell cần Azure Files để persist $HOME — lần đầu chạy sẽ hỏi tạo storage.',
            'az CLI dùng được trên Windows/macOS/Linux; Azure PowerShell cũng cross-platform (module Az).',
            'Bicep → ARM: az bicep build; ARM → Bicep: az bicep decompile.',
        ],
        lab: {
            title: 'Tạo rg-demo bằng cả 4 cách', steps: [
                'Portal: tạo rg-demo-portal.',
                'Cloud Shell (Bash): az group create --name rg-demo-cli --location southeastasia.',
                'Cloud Shell (PowerShell): New-AzResourceGroup -Name rg-demo-ps -Location southeastasia.',
                'Viết file rg.bicep trong Cloud Shell, deploy tạo rg-demo-bicep.',
                'Xoá cả 4 nhóm — làm lại lần 2 cho thuộc tay.',
            ]
        },
        links: [
            { label: 'Azure CLI docs', url: 'https://learn.microsoft.com/cli/azure/' },
            { label: 'Azure PowerShell docs', url: 'https://learn.microsoft.com/powershell/azure/' },
            { label: 'Bicep docs', url: 'https://learn.microsoft.com/azure/azure-resource-manager/bicep/' },
            { label: 'Cloud Shell overview', url: 'https://learn.microsoft.com/azure/cloud-shell/overview' },
        ],
    }
);