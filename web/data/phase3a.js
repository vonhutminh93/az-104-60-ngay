/* Giai đoạn 3 · Compute — phần A (Ngày 28–34): ARM/Bicep & VM */
window.DAYS = window.DAYS || [];
window.DAYS.push(
    {
        day: 28, phase: 3, type: 'lesson',
        title: 'ARM templates & Bicep: đọc hiểu cấu trúc',
        summary: 'Infrastructure as Code: mô tả hạ tầng bằng file khai báo. Đọc được JSON/Bicep là kỹ năng đề thi kiểm tra trực tiếp.',
        goals: [
            'Nắm các khối ARM template: parameters, variables, resources, outputs',
            'Đọc hiểu file Bicep tương đương',
            'Hiểu declarative + idempotent nghĩa là gì',
        ],
        sections: [
            {
                h: 'Declarative & idempotent', body: [
                    'Bạn mô tả <strong>trạng thái mong muốn</strong> ("tôi muốn có VM size B ở SEA"), không viết các bước thực hiện. ARM (Azure Resource Manager) tính toán cách đạt trạng thái đó.',
                    '<strong>Idempotent</strong>: deploy cùng file 10 lần → kết quả như nhau, không tạo trùng. File là nguồn sự thật, lưu git, review như code.',
                    'Bicep là DSL gọn hơn, <strong>compile ra ARM JSON</strong> — runtime vẫn là ARM. Mọi thứ Bicep làm được ARM làm được và ngược lại.',
                ]
            },
            {
                h: 'Cấu trúc ARM template', table: {
                    head: ['Khối', 'Vai trò'],
                    rows: [
                        ['$schema / contentVersion', 'Khai báo phiên bản ngôn ngữ template'],
                        ['parameters', 'Giá trị truyền vào lúc deploy (region, tên, size...) — có default, allowedValues'],
                        ['variables', 'Giá trị tính toán nội bộ (nối chuỗi tên...)'],
                        ['resources', 'Danh sách tài nguyên: type, apiVersion, name, location, properties'],
                        ['outputs', 'Giá trị trả về sau deploy (connection string, IP...)'],
                        ['functions', 'Hàm tự định nghĩa (ít dùng)'],
                    ],
                }
            },
            {
                h: 'Bicep — cùng nội dung, ít chữ hơn', body: [
                    'Bicep bỏ dấu ngoặc/quote thừa, dùng tham chiếu symbol thay vì chuỗi resourceId dài dòng, tự suy ra dependsOn từ tham chiếu.',
                    'Module: tách file nhỏ tái sử dụng (như hàm). Loop: for. Điều kiện: if. Đều compile ra copy/condition của ARM.',
                ]
            },
        ],
        commands: [
            { label: 'ARM template — storage account', code: '{\n  "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",\n  "contentVersion": "1.0.0.0",\n  "parameters": {\n    "tenSt": { "type": "string" },\n    "viTri": { "type": "string", "defaultValue": "southeastasia" }\n  },\n  "resources": [{\n    "type": "Microsoft.Storage/storageAccounts",\n    "apiVersion": "2023-01-01",\n    "name": "[parameters(\'tenSt\')]",\n    "location": "[parameters(\'viTri\')]",\n    "sku": { "name": "Standard_LRS" },\n    "kind": "StorageV2",\n    "properties": {}\n  }],\n  "outputs": {\n    "idSt": { "type": "string", "value": "[resourceId(\'Microsoft.Storage/storageAccounts\', parameters(\'tenSt\'))]" }\n  }\n}' },
            { label: 'Bicep tương đương', code: "param tenSt string\nparam viTri string = 'southeastasia'\n\nresource st 'Microsoft.Storage/storageAccounts@2023-01-01' = {\n  name: tenSt\n  location: viTri\n  sku: { name: 'Standard_LRS' }\n  kind: 'StorageV2'\n  properties: {}\n}\n\noutput idSt string = st.id" },
            { label: 'Chuyển đổi 2 chiều', code: 'az bicep build --file main.bicep      # Bicep → JSON\naz bicep decompile --file main.json   # JSON → Bicep' },
        ],
        examTips: [
            'Đề cho đoạn JSON/Bicep hỏi "deploy ra gì" — đọc type + properties + sku.',
            'parameters = đầu vào lúc deploy; variables = tính nội bộ.',
            'Bicep compile ra ARM — không phải runtime riêng.',
            'Idempotent: deploy lại không tạo trùng tài nguyên.',
            'apiVersion quyết định bộ thuộc tính hợp lệ của resource.',
        ],
        lab: {
            title: 'Đọc & chuyển đổi', steps: [
                'Viết file storage.bicep như mẫu, build ra JSON, so sánh 2 file.',
                'Thêm parameter sku với allowedValues [Standard_LRS, Standard_ZRS].',
                'Thêm output endpoint blob.',
                'Decompile JSON ngược lại Bicep — xem khác biệt.',
            ]
        },
        links: [
            { label: 'ARM template structure', url: 'https://learn.microsoft.com/azure/azure-resource-manager/templates/syntax' },
            { label: 'Bicep overview', url: 'https://learn.microsoft.com/azure/azure-resource-manager/bicep/overview' },
        ],
    },
    {
        day: 29, phase: 3, type: 'lesson',
        title: 'Deploy & export: CLI deploy, template spec, convert',
        summary: 'Đưa template vào thực tế: lệnh deploy các scope, what-if xem trước, export tài nguyên đang chạy ra template.',
        goals: [
            'Deploy template ở scope RG / subscription bằng CLI',
            'Dùng --what-if xem trước thay đổi',
            'Export template từ RG có sẵn & template spec',
        ],
        sections: [
            {
                h: 'Deploy theo scope', table: {
                    head: ['Scope', 'Lệnh', 'Dùng khi'],
                    rows: [
                        ['Resource group', 'az deployment group create', 'Tài nguyên trong 1 RG (phổ biến nhất)'],
                        ['Subscription', 'az deployment sub create', 'Tạo RG, policy assignment, RBAC cấp sub'],
                        ['Management group', 'az deployment mg create', 'Policy/RBAC cấp MG'],
                        ['Tenant', 'az deployment tenant create', 'Tạo MG, định nghĩa cấp tenant'],
                    ],
                }, body: [
                    'Chế độ deploy: <strong>Incremental</strong> (mặc định — thêm/sửa, không đụng đồ ngoài template) vs <strong>Complete</strong> (XOÁ tài nguyên trong RG không có trong template — nguy hiểm, đề hay hỏi).',
                    '<strong>--what-if</strong>: chạy thử, in ra sẽ tạo/sửa/xoá gì mà không làm thật. Luôn dùng trước Complete mode.',
                ]
            },
            {
                h: 'Parameter file & template spec', body: [
                    'Tách tham số ra file <code>azuredeploy.parameters.json</code> — mỗi môi trường 1 file (dev/prod), template giữ nguyên.',
                    '<strong>Template spec</strong>: đóng gói template thành tài nguyên Azure có version, chia sẻ trong tổ chức qua RBAC — người khác deploy mà không thấy/sửa code gốc. Khác với template trên git (ai clone cũng thấy).',
                ]
            },
            {
                h: 'Export & decompile', body: [
                    'RG đang chạy → Export template (portal) hoặc az group export → JSON trạng thái hiện tại. Export KHÔNG hoàn hảo: nhiều thuộc tính read-only/thừa, cần dọn trước khi tái sử dụng.',
                    'Convert sang Bicep: az bicep decompile. Đây là cách học template nhanh: dựng tay trong portal → export → đọc.',
                ]
            },
        ],
        commands: [
            { label: 'Deploy vào RG', code: 'az deployment group create -g rg-demo \\\n  --template-file main.bicep --parameters tenSt=stcontoso2026' },
            { label: 'Xem trước thay đổi', code: 'az deployment group what-if -g rg-demo --template-file main.bicep' },
            { label: 'Deploy scope subscription (tạo RG)', code: 'az deployment sub create --location southeastasia --template-file rg.bicep' },
            { label: 'Export RG ra template', code: 'az group export --name rg-demo > exported.json' },
            { label: 'Tạo template spec', code: 'az ts create --name st-spec --version 1.0 -g rg-templates \\\n  --template-file main.bicep --location southeastasia' },
        ],
        examTips: [
            'Complete mode XOÁ đồ ngoài template trong RG — câu hỏi kinh điển.',
            'what-if = xem trước, không thay đổi gì.',
            'Chia sẻ template có version + RBAC, giấu code → template spec.',
            'Tạo resource group bằng template → deploy scope subscription (RG chưa tồn tại!).',
            'Export template cần dọn dẹp — không deploy lại nguyên xi được ngay.',
        ],
        lab: {
            title: 'Deploy vòng đời đầy đủ', steps: [
                'Deploy main.bicep (ngày 28) vào rg-demo với parameter file.',
                'Sửa sku trong file → what-if → thấy sẽ update → deploy thật.',
                'Thêm storage thứ hai ngoài template bằng tay → deploy Complete mode what-if → thấy nó sắp bị xoá (đừng chạy thật!).',
                'Export rg-demo, decompile sang Bicep, đọc.',
                'Tạo template spec version 1.0.',
            ]
        },
        links: [
            { label: 'Deploy bằng CLI', url: 'https://learn.microsoft.com/azure/azure-resource-manager/templates/deploy-cli' },
            { label: 'Deployment modes', url: 'https://learn.microsoft.com/azure/azure-resource-manager/templates/deployment-modes' },
            { label: 'Template specs', url: 'https://learn.microsoft.com/azure/azure-resource-manager/templates/template-specs' },
        ],
    },
    {
        day: 30, phase: 3, type: 'lesson',
        title: 'Virtual machines: tạo VM, size & disk',
        summary: 'IaaS cốt lõi: chọn size đúng workload, hiểu OS disk / data disk / temp disk và các loại managed disk.',
        goals: [
            'Tạo VM bằng portal/CLI với đủ thành phần đi kèm',
            'Đọc tên size VM (series) và chọn theo workload',
            'Phân biệt OS/data/temp disk và tier managed disk',
        ],
        sections: [
            {
                h: 'Tạo VM — những gì được tạo kèm?', body: [
                    'Một VM không đứng một mình: <strong>NIC</strong> (network interface) gắn vào subnet của VNet, <strong>OS disk</strong>, có thể public IP + NSG. Portal tạo giùm cả bộ; CLI tạo tối giản hơn.',
                    'Chọn image: Windows Server, Ubuntu, RHEL... hoặc custom image/marketplace. Kích thước, region, availability option quyết định ngay lúc tạo — một số không đổi được sau.',
                ]
            },
            {
                h: 'Đọc tên size VM', body: [
                    'Ví dụ <code>Standard_D2s_v5</code>: D = series (general purpose), 2 = vCPU, s = hỗ trợ Premium SSD, v5 = thế hệ. Chữ bổ sung: a = AMD, p = ARM, i = isolated, t = constrained vCPU, m = memory lớn.',
                ], table: {
                    head: ['Series', 'Đặc tính', 'Workload'],
                    rows: [
                        ['B', 'Burstable — tích credit CPU', 'Dev/test, web nhỏ, tiết kiệm'],
                        ['D', 'General purpose, cân bằng CPU/RAM', 'App server, web vừa'],
                        ['E', 'Memory tối ưu', 'Database, cache lớn'],
                        ['F', 'Compute tối ưu (CPU/RAM cao)', 'Batch, game server'],
                        ['M', 'RAM khổng lồ (tới vài TB)', 'SAP HANA, SQL lớn'],
                        ['N (NC/ND/NV)', 'GPU', 'AI/ML, render'],
                    ],
                }
            },
            {
                h: 'Ba loại disk của VM', table: {
                    head: ['Disk', 'Bền vững?', 'Dùng cho'],
                    rows: [
                        ['OS disk (C: / dev/sda)', '✓ managed disk', 'Hệ điều hành — bắt buộc'],
                        ['Data disk', '✓ managed disk, gắn thêm', 'Dữ liệu app, database — LUN'],
                        ['Temp disk (D: / dev/sdb)', '✕ MẤT khi deallocate/move', 'Pagefile, cache tạm — đừng để dữ liệu!'],
                    ],
                }, body: [
                    'Managed disk tier: <strong>Standard HDD</strong> (rẻ, backup/dev) → <strong>Standard SSD</strong> (nhẹ nhàng, độ trễ ổn) → <strong>Premium SSD</strong> (production, SLA single instance) → <strong>Premium SSD v2 / Ultra</strong> (IOPS/throughput chỉnh độc lập, hiệu năng cực cao).',
                    'Disk lớn hơn = IOPS/throughput cao hơn (trừ v2/Ultra chỉnh riêng). Resize disk: phải deallocate VM (OS disk), data disk một số loại online được.',
                ]
            },
        ],
        commands: [
            { label: 'Tạo VM Ubuntu nhanh', code: 'az vm create -g rg-demo --name vm1 --image Ubuntu2204 \\\n  --size Standard_B2s --admin-username azureuser --generate-ssh-keys' },
            { label: 'Tạo VM Windows', code: 'az vm create -g rg-demo --name vmwin --image Win2022Datacenter \\\n  --size Standard_D2s_v5 --admin-username admincontoso --admin-password "MatKhau@123"' },
            { label: 'Gắn thêm data disk', code: 'az vm disk attach -g rg-demo --vm-name vm1 --name disk-data1 \\\n  --new --size-gb 128 --sku Premium_LRS' },
            { label: 'Liệt kê size theo region', code: 'az vm list-sizes --location southeastasia -o table | head -20' },
            { label: 'Resize VM (có thể cần deallocate)', code: 'az vm resize -g rg-demo --name vm1 --size Standard_D4s_v5' },
        ],
        examTips: [
            'Temp disk MẤT dữ liệu khi deallocate — không để database/pagefile quan trọng lâu dài.',
            'B-series burstable cho workload nhàn rỗi thỉnh thoảng bùng nổ — rẻ nhất.',
            'Premium SSD điều kiện SLA 99.9% single instance.',
            'Resize size đôi khi phải deallocate (khác cluster phần cứng).',
            'Data disk gắn bằng LUN; OS disk không detach được kiểu thường.',
        ],
        lab: {
            title: 'Dựng VM đủ bộ', steps: [
                'Tạo vm1 Ubuntu B2s — liệt kê tài nguyên sinh kèm trong RG.',
                'SSH vào, xem temp disk (lsblk — ổ không có trong portal).',
                'Gắn data disk 128GB, format + mount trong Linux.',
                'Deallocate → start lại → kiểm tra temp disk mất dữ liệu, data disk còn.',
                'Resize lên size khác, quan sát có bị đòi deallocate không.',
            ]
        },
        links: [
            { label: 'VM sizes', url: 'https://learn.microsoft.com/azure/virtual-machines/sizes/overview' },
            { label: 'Managed disks', url: 'https://learn.microsoft.com/azure/virtual-machines/managed-disks-overview' },
            { label: 'Tạo VM CLI', url: 'https://learn.microsoft.com/azure/virtual-machines/linux/quick-create-cli' },
        ],
    },
    {
        day: 31, phase: 3, type: 'lesson',
        title: 'VM availability: zones, sets, update & fault domain',
        summary: 'Chống sự cố phần cứng và bảo trì: availability set (trong 1 DC) vs availability zone (khác DC). SLA gắn với lựa chọn này.',
        goals: [
            'Phân biệt availability set vs zone và SLA từng mô hình',
            'Hiểu fault domain / update domain',
            'Chọn đúng mô hình theo yêu cầu đề bài',
        ],
        sections: [
            {
                h: 'Hai mối đe doạ', body: [
                    '<strong>Hỏng phần cứng</strong> (rack mất điện, switch chết) và <strong>bảo trì có kế hoạch</strong> (host cần reboot). Azure trải VM của bạn ra để cả hai không giết cả cụm.',
                ]
            },
            {
                h: 'Availability Set — trong MỘT datacenter', body: [
                    '<strong>Fault domain (FD)</strong>: nhóm phần cứng chung nguồn điện/switch (như rack). Mặc định 2–3 FD; VM trong set trải đều các FD → hỏng 1 rack không mất hết.',
                    '<strong>Update domain (UD)</strong>: nhóm reboot cùng lúc khi bảo trì. Mặc định 5 UD (tối đa 20); Azure reboot từng UD một → luôn có VM sống.',
                    'Availability set KHÔNG bảo vệ cháy cả datacenter — mọi VM vẫn trong 1 DC. SLA 99.95% (≥ 2 VM trong set, premium disk).',
                ]
            },
            {
                h: 'Availability Zone — KHÁC datacenter', body: [
                    'VM đặt ở các zone khác nhau (zone 1, 2, 3) = các DC khác nhau trong region. Cháy 1 DC vẫn sống. <strong>SLA 99.99%</strong> với ≥ 2 VM ở ≥ 2 zone.',
                    'Zonal deployment: bạn tự chọn zone cho từng VM. Zone-redundant (VMSSFlexible, một số dịch vụ) tự trải zone giùm.',
                ], table: {
                    head: ['Mô hình', 'Chống rack chết', 'Chống DC cháy', 'SLA'],
                    rows: [
                        ['Single VM + Premium SSD', '✕', '✕', '99.9%'],
                        ['Availability Set (≥2 VM)', '✓ (FD)', '✕', '99.95%'],
                        ['≥2 VM khác Zone', '✓', '✓', '99.99%'],
                    ],
                }
            },
            {
                h: 'Chọn thế nào?', body: [
                    'Region không hỗ trợ zone → availability set là lựa chọn tốt nhất. Region có zone → ưu tiên zone cho hệ quan trọng. App cần độ trễ cực thấp giữa các node có thể cân nhắc set (cùng DC) + proximity placement group.',
                    'VM tạo rồi KHÔNG chuyển từ thường sang set/zone được — phải tạo lại (hoặc dùng script migrate). Quyết định ngay lúc tạo!',
                ]
            },
        ],
        commands: [
            { label: 'Tạo availability set 3 FD / 5 UD', code: 'az vm availability-set create -g rg-demo --name avset-web \\\n  --platform-fault-domain-count 3 --platform-update-domain-count 5' },
            { label: 'Tạo 2 VM vào set', code: 'az vm create -g rg-demo --name vm-web1 --image Ubuntu2204 \\\n  --availability-set avset-web --generate-ssh-keys --admin-username azureuser\naz vm create -g rg-demo --name vm-web2 --image Ubuntu2204 \\\n  --availability-set avset-web --generate-ssh-keys --admin-username azureuser' },
            { label: 'Tạo VM vào zone cụ thể', code: 'az vm create -g rg-demo --name vm-z1 --image Ubuntu2204 --zone 1 \\\n  --generate-ssh-keys --admin-username azureuser\naz vm create -g rg-demo --name vm-z2 --image Ubuntu2204 --zone 2 \\\n  --generate-ssh-keys --admin-username azureuser' },
        ],
        examTips: [
            'SLA 99.99% = ≥ 2 VM ≥ 2 ZONE (không phải set!). 99.95% = set.',
            'Update domain chống bảo trì reboot; fault domain chống hỏng phần cứng.',
            'Mặc định 5 UD, tối đa 20; FD 2–3 tuỳ region.',
            'Không thêm VM có sẵn vào availability set — tạo lại.',
            'Set cùng DC — không cứu được cháy DC.',
        ],
        lab: {
            title: 'Set vs Zone', steps: [
                'Tạo avset 3FD/5UD, 2 VM vào set — xem cột FD/UD trong portal.',
                'Tạo 2 VM zone 1 và zone 2.',
                'So sánh SLA trong tài liệu với 2 mô hình vừa dựng.',
                'Thử thêm VM có sẵn vào set → không có tuỳ chọn — ghi nhớ.',
            ]
        },
        links: [
            { label: 'Availability sets', url: 'https://learn.microsoft.com/azure/virtual-machines/availability-set-overview' },
            { label: 'Availability zones', url: 'https://learn.microsoft.com/azure/reliability/availability-zones-overview' },
            { label: 'VM SLA', url: 'https://www.microsoft.com/licensing/docs/view/Service-Level-Agreements-SLA-for-Online-Services' },
        ],
    },
    {
        day: 32, phase: 3, type: 'lesson',
        title: 'VM Scale Sets & autoscale',
        summary: 'Đàn VM giống hệt nhau, tự tăng giảm theo tải. Uniform vs Flexible, rule scale theo metric/lịch.',
        goals: [
            'Tạo VMSS và phân biệt orchestration Uniform / Flexible',
            'Viết autoscale rule: scale out khi CPU > 70%, scale in khi < 30%',
            'Hiểu min/max/default instance và cooldown',
        ],
        sections: [
            {
                h: 'VMSS là gì?', body: [
                    '<strong>Virtual Machine Scale Sets</strong>: quản lý nhóm VM cùng image/cấu hình như MỘT đơn vị. Tăng giảm số instance (scale out/in) thủ công hoặc tự động theo metric/lịch. Đứng sau Load Balancer/App Gateway để chia tải.',
                    'Scale up (size to hơn) khác scale out (thêm máy) — VMSS chủ yếu nói về out/in.',
                ]
            },
            {
                h: 'Uniform vs Flexible', table: {
                    head: ['', 'Uniform', 'Flexible'],
                    rows: [
                        ['VM model', 'Đồng nhất từ template', 'Trộn VM tạo riêng + VM từ template'],
                        ['Quản lý', 'Qua VMSS API, VM ẩn danh (vmss_0, _1...)', 'VM là resource độc lập, thêm vào set'],
                        ['Zone/set', 'Tự trải FD trong 1 DC (hoặc zone)', 'Tự do chọn zone, spread tối đa'],
                        ['Hợp với', 'Stateless lớn, đồng nhất', 'Cần kiểm soát từng VM, workload trộn'],
                    ],
                }
            },
            {
                h: 'Autoscale rules', body: [
                    'Rule = metric + điều kiện + hành động. Ví dụ: CPU trung bình toàn set > 70% trong 10 phút → +2 instance; < 30% → −1. Luôn có <strong>min / max / default</strong> instance để chặn runaway.',
                    '<strong>Cooldown</strong>: sau khi scale, chờ N phút mới scale tiếp — tránh dao động. Scale in có chính sách chọn nạn nhân (Default: cân bằng zone/FD rồi xoá mới nhất; NewestVM; OldestVM).',
                    'Scale theo lịch: 8h sáng lên 10 máy, 18h về 2 — hợp giờ hành chính. Kết hợp được với rule metric.',
                    'Custom metric (từ app qua Application Insights) cũng scale được — không chỉ CPU host.',
                ]
            },
        ],
        commands: [
            { label: 'Tạo VMSS Uniform 2 instance', code: 'az vmss create -g rg-demo --name vmss-web --image Ubuntu2204 \\\n  --instance-count 2 --vm-sku Standard_B2s --generate-ssh-keys \\\n  --admin-username azureuser --orchestration-mode Uniform' },
            { label: 'Scale tay lên 5', code: 'az vmss scale -g rg-demo --name vmss-web --new-capacity 5' },
            { label: 'Autoscale rule CPU', code: 'az monitor autoscale create -g rg-demo \\\n  --resource <vmss-id> --min-count 2 --max-count 10 --count 2\naz monitor autoscale rule create -g rg-demo --autoscale-name <ten> \\\n  --condition "Percentage CPU > 70 avg 10m" --scale out 2' },
        ],
        examTips: [
            'Thêm máy = scale out; máy to hơn = scale up — đọc kỹ đề hỏi gì.',
            'Uniform: VM đồng nhất quản qua VMSS; Flexible: trộn VM độc lập.',
            'Autoscale luôn cần min/max — câu hỏi thiết kế an toàn.',
            'Scale in mặc định cân bằng zone/FD rồi xoá VM mới nhất.',
            'VMSS tự trải fault domain — không cần tạo availability set riêng (Uniform).',
        ],
        lab: {
            title: 'Đàn VM tự lớn', steps: [
                'Tạo vmss-web 2 instance sau Load Balancer.',
                'Scale tay lên 5, xem 5 VM xuất hiện.',
                'Tạo autoscale: CPU > 70% +2, < 30% −1, min 2 max 10.',
                'SSH vào 1 máy chạy stress-ng đốt CPU → quan sát scale out (chờ 10–15 phút).',
                'Tắt stress → chờ scale in.',
            ]
        },
        links: [
            { label: 'VMSS overview', url: 'https://learn.microsoft.com/azure/virtual-machine-scale-sets/overview' },
            { label: 'Orchestration modes', url: 'https://learn.microsoft.com/azure/virtual-machine-scale-sets/virtual-machine-scale-sets-orchestration-modes' },
            { label: 'Autoscale overview', url: 'https://learn.microsoft.com/azure/azure-monitor/autoscale/autoscale-overview' },
        ],
    },
    {
        day: 33, phase: 3, type: 'lesson',
        title: 'VM vận hành: move, resize, encryption & run command',
        summary: 'Đời sống VM sau khi tạo: đổi size, chuyển RG/region, mã hoá disk, chạy lệnh không cần SSH/RDP.',
        goals: [
            'Resize & move VM đúng quy trình',
            'Hiểu encryption at host vs Azure Disk Encryption (ADE)',
            'Dùng Run Command / Custom Script Extension',
        ],
        sections: [
            {
                h: 'Resize & move', body: [
                    '<strong>Resize</strong>: đổi size trong cùng region. Nếu size mới cần cluster phần cứng khác → phải deallocate trước. Portal tự liệt kê size khả dụng.',
                    '<strong>Move RG/subscription</strong>: như ngày 11 — VM + NIC + disk move chung nhóm ràng buộc; availability set phải move cả cụm.',
                    '<strong>Move region</strong>: Azure Resource Mover — thực chất tạo bản sao ở region đích rồi commit; có downtime lúc cutover.',
                ]
            },
            {
                h: 'Hai kiểu mã hoá disk', table: {
                    head: ['', 'Encryption at host', 'Azure Disk Encryption (ADE)'],
                    rows: [
                        ['Mã hoá ở đâu', 'Trên HOST vật lý — data, temp disk, snapshot đều mã hoá', 'Bên TRONG OS: BitLocker (Win) / DM-Crypt (Linux)'],
                        ['Bao gồm OS disk?', '✓ cả OS + data + temp', '✓ OS + data (không temp)'],
                        ['Khoá', 'Platform hoặc CMK', 'Key Vault (BEK + KEK)'],
                        ['Bật khi', 'Lúc tạo VM (register feature)', 'Sau khi tạo, chạy extension'],
                    ],
                }, body: [
                    'Mặc định managed disk đã mã hoá SSE (platform key) — encryption at host/ADE là lớp THÊM cho yêu cầu kiểm soát khoá/compliance.',
                ]
            },
            {
                h: 'Run Command & extensions', body: [
                    '<strong>Run Command</strong>: chạy script trong VM qua Azure agent — KHÔNG cần mở port SSH/RDP, dùng được khi mạng lỗi. Portal: VM → Run command; hợp sửa lỗi khẩn.',
                    '<strong>Custom Script Extension</strong>: tải script từ storage/URL và chạy — bootstrap cài app lúc tạo VM. Khác Run Command ở chỗ khai báo được trong template/VMSS (tự động hàng loạt).',
                    'Các extension khác hay gặp: Azure Monitor Agent (ngày 55), Dependency agent, DSC ( Desired State Configuration).',
                ]
            },
        ],
        commands: [
            { label: 'Deallocate rồi resize', code: 'az vm deallocate -g rg-demo --name vm1\naz vm resize -g rg-demo --name vm1 --size Standard_E2s_v5\naz vm start -g rg-demo --name vm1' },
            { label: 'Run Command (không cần SSH)', code: 'az vm run-command invoke -g rg-demo --name vm1 \\\n  --command-id RunShellScript --scripts "df -h && uptime"' },
            { label: 'Custom Script Extension', code: 'az vm extension set -g rg-demo --vm-name vm1 \\\n  --name CustomScript --publisher Microsoft.Azure.Extensions \\\n  --settings \'{"fileUris":["https://.../install.sh"],"commandToExecute":"bash install.sh"}\'' },
            { label: 'Bật ADE (Key Vault có sẵn)', code: 'az vm encryption enable -g rg-demo --name vm1 \\\n  --disk-encryption-keyvault kv-contoso --volume-type ALL' },
        ],
        examTips: [
            'Không SSH/RDP được mà cần chạy lệnh sửa → Run Command (qua agent, không cần port).',
            'Mã hoá temp disk + snapshot → encryption at host (ADE không mã hoá temp).',
            'ADE dùng BitLocker/DM-Crypt + Key Vault — từ khoá nhận diện trong đề.',
            'Resize khác cluster → deallocate trước.',
            'Bootstrap hàng loạt VMSS → Custom Script Extension trong template.',
        ],
        lab: {
            title: 'Vận hành VM', steps: [
                'Deallocate vm1, resize sang E-series, start lại.',
                'Chặn hết port NSG → Run Command vẫn chạy được (chứng minh không cần mạng vào).',
                'Tạo Key Vault (purge protection), bật ADE cho VM Windows nếu có.',
                'Gắn Custom Script Extension cài nginx, mở web kiểm tra.',
            ]
        },
        links: [
            { label: 'Encryption at host', url: 'https://learn.microsoft.com/azure/virtual-machines/disk-encryption-overview' },
            { label: 'ADE', url: 'https://learn.microsoft.com/azure/virtual-machines/windows/disk-encryption-overview' },
            { label: 'Run Command', url: 'https://learn.microsoft.com/azure/virtual-machines/run-command-overview' },
        ],
    },
    {
        day: 34, phase: 3, type: 'quiz',
        title: '🔁 Quiz: Ôn ARM/Bicep & VM (ngày 28–33)',
        summary: '5 câu deploy mode, SLA, disk, autoscale và encryption — chốt nửa đầu Compute.',
        goals: ['Củng cố ngày 28–33', 'Nhớ SLA 99.9/99.95/99.99 và Complete mode'],
        sections: [],
        quiz: [
            {
                q: 'RG có 5 tài nguyên, template chỉ khai báo 3. Deploy COMPLETE mode chuyện gì xảy ra?',
                opts: ['2 tài nguyên ngoài template bị XOÁ', 'Giữ nguyên, chỉ thêm 3 cái', 'Báo lỗi conflicts'],
                ok: 0, why: 'Complete = trạng thái RG phải khớp template — đồ thừa bị xoá. Incremental mới giữ nguyên.'
            },
            {
                q: 'SLA 99.99% cho VM đạt bằng cách nào?',
                opts: ['1 VM + Premium SSD', '2 VM trong availability set', '≥ 2 VM ở ≥ 2 availability zone'],
                ok: 2, why: '99.9% single+premium; 99.95% set; 99.99% khác zone.'
            },
            {
                q: 'Dữ liệu nào MẤT khi VM bị deallocate?',
                opts: ['OS disk', 'Data disk', 'Temp disk'],
                ok: 2, why: 'Temp disk nằm trên host vật lý — deallocate/move là mất. OS/data là managed disk bền vững.'
            },
            {
                q: 'VMSS cần tự thêm máy khi CPU > 70% và không bao giờ vượt 10 máy. Cấu hình gì?',
                opts: ['Scale up size VM', 'Autoscale rule scale out + max 10', 'Availability set 10 FD'],
                ok: 1, why: 'Thêm máy = scale out theo metric, max-count chặn trần. Scale up là đổi size — chuyện khác.'
            },
            {
                q: 'Yêu cầu mã hoá CẢ temp disk và snapshot của VM. Chọn gì?',
                opts: ['Azure Disk Encryption (BitLocker)', 'Encryption at host', 'SSE mặc định là đủ'],
                ok: 1, why: 'Encryption at host mã hoá trên host: OS + data + temp + snapshot. ADE chỉ OS/data trong OS.'
            },
        ],
        commands: [], examTips: [], links: [],
    }
);