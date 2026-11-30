/* Giai đoạn 3 · Compute — phần B (Ngày 35–41): Containers & App Service */
window.DAYS = window.DAYS || [];
window.DAYS.push(
    {
        day: 35, phase: 3, type: 'lesson',
        title: 'Azure Container Registry & Container Instances',
        summary: 'Kho image riêng (ACR) và cách chạy container nhanh nhất không cần quản server (ACI).',
        goals: [
            'Tạo ACR, build & push image',
            'Chạy container bằng ACI một lệnh, expose port, xem log',
            'Hiểu ACI hợp việc gì và không hợp việc gì',
        ],
        sections: [
            {
                h: 'Container vs VM — nhắc nhanh', body: [
                    'Container đóng gói app + dependencies, chạy chung kernel host — khởi động giây, nhẹ hơn VM nhiều. VM ảo hoá cả OS. AZ-104 không hỏi sâu Docker nhưng phải vận hành được các dịch vụ container Azure.',
                ]
            },
            {
                h: 'Azure Container Registry (ACR)', body: [
                    'Registry Docker riêng của bạn: <code>tenacr.azurecr.io</code>. Tier: Basic (dev), Standard (production vừa), Premium (geo-replication, private link, dung lượng lớn).',
                    '<strong>ACR Tasks</strong>: build image ngay trên cloud từ source/Dockerfile (khỏi cài Docker local), tự build khi code thay đổi, quét lỗ hổng.',
                    'ACI/AKS/App Service kéo image từ ACR bằng admin account, managed identity hoặc service principal.',
                ]
            },
            {
                h: 'Azure Container Instances (ACI)', body: [
                    'Chạy container <strong>không quản server</strong>: đưa image + CPU/RAM + port → chạy. Tính tiền theo giây tài nguyên container chạy.',
                    'Hợp: job ngắn (batch, render), burst theo sự kiện, dev/test nhanh, container đơn lẻ hoặc container group (vài container chung localhost/storage).',
                    'Không hợp: hệ microservices lớn cần orchestration, service discovery, scale phức tạp → AKS hoặc Container Apps (ngày 36).',
                    'Restart policy: Always (mặc định, service), Never (job chạy xong thôi), OnFailure. Container group chung IP public + các container gọi nhau qua localhost.',
                ]
            },
        ],
        commands: [
            { label: 'Tạo ACR & build image trên cloud', code: 'az acr create -g rg-demo --name acrcontoso2026 --sku Basic\naz acr build --registry acrcontoso2026 --image web:v1 .' },
            { label: 'Push image từ máy local', code: 'az acr login --name acrcontoso2026\ndocker tag web:v1 acrcontoso2026.azurecr.io/web:v1\ndocker push acrcontoso2026.azurecr.io/web:v1' },
            { label: 'Chạy ACI 1 lệnh', code: 'az container create -g rg-demo --name web-job \\\n  --image acrcontoso2026.azurecr.io/web:v1 \\\n  --cpu 1 --memory 1.5 --ports 80 --dns-name-label webcontoso \\\n  --registry-login-server acrcontoso2026.azurecr.io \\\n  --registry-username <user> --registry-password <pass>' },
            { label: 'Xem log & trạng thái', code: 'az container logs -g rg-demo --name web-job\naz container show -g rg-demo --name web-job --query instanceView.state' },
        ],
        examTips: [
            'Chạy container nhanh không quản hạ tầng → ACI (không phải AKS).',
            'Build image không cần Docker local → az acr build (ACR Tasks).',
            'ACI tính tiền theo giây CPU+RAM thực chạy.',
            'Container group: chung IP, gọi nhau localhost, share volume.',
            'Job chạy một lần → restart policy Never.',
        ],
        lab: {
            title: 'Từ code đến container chạy', steps: [
                'Tạo ACR Basic.',
                'Viết app nhỏ + Dockerfile (hoặc dùng image nginx mẫu).',
                'az acr build — không cần Docker trên máy.',
                'Chạy ACI với dns-name-label, mở URL public.',
                'Xem logs, restart, xoá — cảm nhận tốc độ giây.',
            ]
        },
        links: [
            { label: 'ACR overview', url: 'https://learn.microsoft.com/azure/container-registry/container-registry-intro' },
            { label: 'ACI overview', url: 'https://learn.microsoft.com/azure/container-instances/container-instances-overview' },
            { label: 'ACR Tasks', url: 'https://learn.microsoft.com/azure/container-registry/container-registry-tasks-overview' },
        ],
    },
    {
        day: 36, phase: 3, type: 'lesson',
        title: 'Azure Container Apps: environment, revision & scale',
        summary: 'Serverless container cho microservices: scale theo HTTP/queue (KEDA), kể cả về 0. Revision + traffic split cho deploy an toàn.',
        goals: [
            'Hiểu environment → app → revision',
            'Cấu hình scale rule HTTP/event và scale-to-zero',
            'Chia traffic giữa các revision (blue-green/canary)',
        ],
        sections: [
            {
                h: 'Container Apps đứng ở đâu?', table: {
                    head: ['Dịch vụ', 'Khi nào'],
                    rows: [
                        ['ACI', 'Container đơn lẻ/job, không cần scale thông minh'],
                        ['Container Apps', 'Microservices/API/event-driven, scale tự động kể cả về 0, không quản cluster'],
                        ['AKS', 'Cần toàn quyền Kubernetes, hệ lớn phức tạp'],
                    ],
                }, body: [
                    'Container Apps xây trên Kubernetes + KEDA + Dapr + Envoy nhưng GIẤU hết — bạn chỉ đưa image và cấu hình scale.',
                ]
            },
            {
                h: 'Cấu trúc', body: [
                    '<strong>Environment</strong>: biên giới bảo mật/network chung cho nhóm apps (chung VNet, chung Log Analytics). Apps cùng environment gọi nhau an toàn.',
                    '<strong>Container app</strong>: 1 đơn vị deploy (image, ingress, scale rules). <strong>Revision</strong>: snapshot bất biến mỗi lần đổi image/config — revision mới không tự nhận traffic nếu chế độ multiple.',
                ]
            },
            {
                h: 'Scale & traffic', body: [
                    '<strong>Scale rules</strong> (KEDA): HTTP (số request đồng thời), TCP, hoặc event (Azure Queue length, Service Bus, Kafka...). minReplicas = 0 → <strong>scale to zero</strong> khi không tải (không tốn tiền), request đầu tiên chịu cold start.',
                    '<strong>Traffic split</strong>: chế độ multiple revisions → chia 90% revision cũ / 10% revision mới (canary), ổn thì chuyển 100%. Nhãn revision cho phép test URL riêng trước khi nhận traffic.',
                    'Ingress: external (public/internal trong VNet) hoặc disabled (worker nền). Dapr tích hợp sẵn cho service invoke, state, pub/sub.',
                ]
            },
        ],
        commands: [
            { label: 'Tạo environment & app', code: 'az containerapp env create -g rg-demo --name env-contoso --location southeastasia\naz containerapp create -g rg-demo --name api-web \\\n  --environment env-contoso --image acrcontoso2026.azurecr.io/web:v1 \\\n  --target-port 80 --ingress external \\\n  --min-replicas 0 --max-replicas 10 \\\n  --scale-rule-name http-rule --scale-rule-http-concurrency 50' },
            { label: 'Update image → revision mới', code: 'az containerapp update -g rg-demo --name api-web \\\n  --image acrcontoso2026.azurecr.io/web:v2' },
            { label: 'Chia traffic canary', code: 'az containerapp ingress traffic set -g rg-demo --name api-web \\\n  --revision-weight web-v1=90 web-v2=10' },
        ],
        examTips: [
            'Scale về 0 khi rảnh → Container Apps (ACI không tự scale, App Service plan không về 0 trừ consumption).',
            'Scale theo độ dài queue → KEDA event rule trong Container Apps.',
            'Canary 90/10 → multiple revision mode + traffic split.',
            'Environment = biên giới network chung; app cùng env gọi nhau nội bộ.',
            'Revision là bất biến — đổi config sinh revision mới.',
        ],
        lab: {
            title: 'API tự co giãn', steps: [
                'Tạo env + app từ image ngày 35, ingress external, min 0 max 10.',
                'Để yên 10 phút → xem replicas = 0.',
                'Gửi request → cold start rồi chạy; bắn tải liên tục → replicas tăng.',
                'Deploy v2, chia traffic 90/10, gọi 20 lần đếm tỷ lệ.',
            ]
        },
        links: [
            { label: 'Container Apps overview', url: 'https://learn.microsoft.com/azure/container-apps/overview' },
            { label: 'Scale', url: 'https://learn.microsoft.com/azure/container-apps/scale-app' },
            { label: 'Revisions', url: 'https://learn.microsoft.com/azure/container-apps/revisions' },
        ],
    },
    {
        day: 37, phase: 3, type: 'lesson',
        title: 'App Service: plan, tier & scaling',
        summary: 'PaaS web hosting: App Service plan quyết định giá + tính năng; scale up đổi tier, scale out thêm instance.',
        goals: [
            'Hiểu quan hệ app ↔ plan (nhiều app chung 1 plan)',
            'So sánh tier: Free/Shared/Basic/Standard/Premium/Isolated',
            'Scale up vs scale out & autoscale theo metric/lịch',
        ],
        sections: [
            {
                h: 'App Service & plan', body: [
                    '<strong>App Service</strong>: host web app/API/backend bằng .NET, Java, Node, Python, PHP hoặc container — Microsoft quản OS/runtime/patch. Hỗ trợ Windows & Linux.',
                    '<strong>App Service plan</strong> = "cái máy" bên dưới: region + số instance + size instance + tier giá. <strong>Nhiều app chạy chung 1 plan</strong> (chung tiền, chung tài nguyên) — app mới thêm vào plan có sẵn không tốn thêm nếu còn chỗ.',
                ]
            },
            {
                h: 'Các tier — mở khoá tính năng', table: {
                    head: ['Tier', 'Đặc điểm chính'],
                    rows: [
                        ['Free/Shared', 'Dev/test, chung hạ tầng, KHÔNG custom domain/SSL đầy đủ, không scale out'],
                        ['Basic (B1–B3)', 'Dedicated, custom domain + SSL, manual scale tối đa 3'],
                        ['Standard (S1–S3)', 'Autoscale (10), deployment slots (5), backup hằng ngày'],
                        ['Premium (P1v3...)', 'Slot 20, scale 30, phần cứng mạnh, Private Link'],
                        ['Isolated (ASE)', 'Environment riêng trong VNet, cách ly hoàn toàn, scale 100'],
                    ],
                }, body: [
                    'Deployment slots, autoscale, backup chỉ từ Standard trở lên — đề hay hỏi "tier rẻ nhất có tính năng X".',
                ]
            },
            {
                h: 'Scale up vs scale out', body: [
                    '<strong>Scale up (vertical)</strong>: đổi tier B1 → P2v3 — máy mạnh hơn, thêm tính năng. <strong>Scale out (horizontal)</strong>: thêm instance chạy song song sau load balancer tự động của plan.',
                    'Autoscale (Standard+): theo CPU %, memory, HTTP queue length, hoặc lịch. Rule giống VMSS: min/max/default + cooldown.',
                    'Nhiều app chung plan scale out → TẤT CẢ app trên plan được thêm instance (scale ở cấp plan, không phải app).',
                ]
            },
        ],
        commands: [
            { label: 'Tạo plan + web app', code: 'az appservice plan create -g rg-demo --name plan-web --sku S1 --is-linux\naz webapp create -g rg-demo --name webcontoso2026 --plan plan-web \\\n  --runtime "NODE:20-lts"' },
            { label: 'Deploy code zip', code: 'az webapp deploy -g rg-demo --name webcontoso2026 --src-path app.zip --type zip' },
            { label: 'Scale out 3 instance', code: 'az appservice plan update -g rg-demo --name plan-web --number-of-workers 3' },
            { label: 'Scale up tier', code: 'az appservice plan update -g rg-demo --name plan-web --sku P1v3' },
        ],
        examTips: [
            'Slot/autoscale/backup cần Standard trở lên — Free/Basic không có.',
            'Scale out ở cấp PLAN — mọi app chung plan cùng hưởng.',
            'Nhiều app chung plan = tiết kiệm, nhưng chung tài nguyên (một app nặng ảnh hưởng cả plan).',
            'Isolated (ASE) khi cần cách ly mạng hoàn toàn trong VNet.',
            'Scale up = đổi tier; scale out = thêm worker.',
        ],
        lab: {
            title: 'Web app đầu tiên', steps: [
                'Tạo plan S1 Linux + web app Node.',
                'Deploy app hello-world bằng zip.',
                'Thêm app thứ hai vào CÙNG plan — xem không tốn thêm tiền.',
                'Scale out 3 worker, xem trong portal Scale out.',
                'Tạo autoscale rule CPU > 70% +1 (max 5).',
            ]
        },
        links: [
            { label: 'App Service overview', url: 'https://learn.microsoft.com/azure/app-service/overview' },
            { label: 'Plans & pricing', url: 'https://learn.microsoft.com/azure/app-service/overview-hosting-plans' },
            { label: 'Scaling', url: 'https://learn.microsoft.com/azure/app-service/manage-scale-up' },
        ],
    },
    {
        day: 38, phase: 3, type: 'lesson',
        title: 'App Service: deployment slots & swap',
        summary: 'Deploy bản mới vào slot staging, warm-up rồi swap — người dùng không thấy downtime, lỗi thì swap ngược.',
        goals: [
            'Tạo slot, deploy bản mới vào staging',
            'Hiểu swap hoạt động thế nào (đổi routing, không copy code)',
            'Phân biệt setting slot-specific vs swapped',
        ],
        sections: [
            {
                h: 'Slot là gì?', body: [
                    'Slot = môi trường sống riêng của app với URL riêng (<code>webcontoso-staging.azurewebsites.net</code>), chạy trên cùng plan. Production là slot mặc định; tạo thêm tối đa 5 (Standard) / 20 (Premium).',
                    'Quy trình chuẩn: deploy v2 vào staging → test URL staging → warm-up (auto-swap bật warm-up request) → <strong>swap</strong> staging ↔ production → v2 live không downtime.',
                ]
            },
            {
                h: 'Swap thực chất là gì?', body: [
                    'Azure KHÔNG copy code giữa slot. Swap = đổi <strong>routing rule</strong>: hostname production trỏ vào worker đang chạy staging và ngược lại. Vì worker đã warm sẵn → zero downtime.',
                    'Rollback: swap lần nữa là về bản cũ ngay — không cần redeploy.',
                ]
            },
            {
                h: 'Setting nào đi theo, nào ở lại?', table: {
                    head: ['Swapped (đi theo code)', 'Slot-specific (ở lại slot)'],
                    rows: [
                        ['App settings thường*', 'Connection strings* (đánh dấu slot setting)'],
                        ['Framework version, handler', 'Publishing endpoints, custom domain'],
                        ['Scale settings (một số)', 'Diagnostic settings, sticky flags'],
                    ],
                }, body: [
                    '*Đánh dấu "Deployment slot setting" (sticky) thì app setting/connection string Ở LẠI slot — kinh điển: staging trỏ DB test, production trỏ DB prod, swap code nhưng connection string không đổi theo.',
                    'Auto swap: deploy xong tự swap sau khi warm-up thành công — cho CI/CD nhanh (không cho Linux một số runtime cũ).',
                ]
            },
        ],
        commands: [
            { label: 'Tạo slot staging', code: 'az webapp deployment slot create -g rg-demo --name webcontoso2026 --slot staging' },
            { label: 'Deploy vào staging', code: 'az webapp deploy -g rg-demo --name webcontoso2026 --slot staging \\\n  --src-path app-v2.zip --type zip' },
            { label: 'Đánh dấu connection string sticky', code: 'az webapp config connection-string set -g rg-demo --name webcontoso2026 \\\n  --settings DbConn="Server=..." --connection-string-type SQLAzure --slot-settings DbConn' },
            { label: 'Swap!', code: 'az webapp deployment slot swap -g rg-demo --name webcontoso2026 \\\n  --slot staging --target-slot production' },
        ],
        examTips: [
            'Swap đổi routing, không copy code — vì thế zero downtime.',
            'Connection string đánh dấu slot setting → KHÔNG swap theo — bẫy kinh điển.',
            'Rollback nhanh nhất: swap ngược.',
            'Slot cần Standard+; số slot theo tier.',
            'Test staging URL trước swap là bước bắt buộc trong quy trình chuẩn.',
        ],
        lab: {
            title: 'Deploy không downtime', steps: [
                'Tạo slot staging cho web app ngày 37.',
                'Đặt app setting MÀU=xanh ở production (sticky), MÀU=đỏ ở staging (sticky).',
                'Deploy v2 vào staging, mở URL staging kiểm tra.',
                'Swap → production thành v2 nhưng MÀU vẫn xanh (sticky ở lại).',
                'Swap ngược → rollback tức thì.',
            ]
        },
        links: [
            { label: 'Deployment slots', url: 'https://learn.microsoft.com/azure/app-service/deploy-staging-slots' },
            { label: 'Slot settings', url: 'https://learn.microsoft.com/azure/app-service/deploy-staging-slots#configure-slot-settings' },
        ],
    },
    {
        day: 39, phase: 3, type: 'lesson',
        title: 'App Service: TLS, custom domain, backup & networking',
        summary: 'Đưa app ra production thật: tên miền riêng + chứng chỉ, backup tự động, và các tuỳ chọn network.',
        goals: [
            'Map custom domain (A/TXT + CNAME) và bind chứng chỉ',
            'Cấu hình backup tự động & restore',
            'Hiểu VNet integration (outbound) vs private endpoint (inbound)',
        ],
        sections: [
            {
                h: 'Custom domain & TLS', body: [
                    'App mặc định <code>ten.azurewebsites.net</code> có HTTPS sẵn. Muốn <code>www.contoso.com</code>: mua domain → thêm DNS record trỏ về app → verify (TXT) → bind.',
                ], table: {
                    head: ['Record', 'Dùng cho'],
                    rows: [
                        ['A + TXT', 'Trỏ IP của app + xác minh ownership (root domain)'],
                        ['CNAME', 'Trỏ ten.azurewebsites.net (subdomain www)'],
                    ],
                }, body: [
                    'Chứng chỉ: <strong>App Service Managed Certificate</strong> (miễn phí, tự renew, chỉ non-root, không wildcard) hoặc mua/App Service Certificate/upload từ Key Vault. Bind SNI SSL (chuẩn) hoặc IP SSL (legacy, tốn tiền).',
                    'HTTPS Only: bật để redirect mọi HTTP → HTTPS. TLS tối thiểu chọn 1.2.',
                ]
            },
            {
                h: 'Backup & restore', body: [
                    'Standard+: backup app (code + config + DB đính kèm) vào storage account, tối đa hằng giờ, giữ N ngày. Restore về chính app hoặc app khác/slot — kịch bản cứu thảm hoạ hoặc clone môi trường.',
                    'Backup thủ công bất kỳ lúc nào; lịch tự động theo giờ/ngày. Snapshot (Premium v2/v3) khác backup: khôi phục nhanh hơn, không cần storage riêng.',
                ]
            },
            {
                h: 'Networking', table: {
                    head: ['Tính năng', 'Hướng', 'Dùng khi'],
                    rows: [
                        ['VNet Integration', 'OUTBOUND — app gọi vào VNet', 'App cần đụng DB/VM trong VNet'],
                        ['Private Endpoint', 'INBOUND — vào app qua IP private', 'Chỉ mạng nội bộ truy cập app'],
                        ['Access Restrictions', 'INBOUND — firewall IP/service endpoint', 'Chặn public theo IP'],
                        ['Hybrid Connections', 'OUTBOUND — tới 1 host:port on-prem', 'Gọi legacy on-prem không cần VPN'],
                    ],
                }
            },
        ],
        commands: [
            { label: 'Map custom domain', code: 'az webapp config hostname add -g rg-demo --webapp-name webcontoso2026 \\\n  --hostname www.contoso.com' },
            { label: 'Tạo managed certificate (miễn phí)', code: 'az webapp config ssl create -g rg-demo --name webcontoso2026 --hostname www.contoso.com\naz webapp config ssl bind -g rg-demo --name webcontoso2026 \\\n  --certificate-thumbprint <thumb> --ssl-type SNI' },
            { label: 'HTTPS only + TLS 1.2', code: 'az webapp update -g rg-demo --name webcontoso2026 --https-only true\naz webapp config set -g rg-demo --name webcontoso2026 --min-tls-version 1.2' },
            { label: 'Cấu hình backup hằng ngày', code: 'az webapp config backup update -g rg-demo --webapp-name webcontoso2026 \\\n  --container-url "<storage-sas-url>" --frequency 1d --retain-one true --retention 30' },
        ],
        examTips: [
            'Managed certificate miễn phí nhưng KHÔNG cho root domain (contoso.com trần) và wildcard.',
            'App gọi vào VNet → VNet Integration (outbound). Mạng nội bộ gọi vào app → Private Endpoint (inbound).',
            'Backup cần Standard+ và storage account đích.',
            'CNAME cho www, A+TXT cho root — câu hỏi DNS mapping.',
            'Swap + backup + TLS là bộ ba production của App Service.',
        ],
        lab: {
            title: 'Production hoá app', steps: [
                '(Có domain riêng thì làm full; không thì đọc flow.)',
                'Bật HTTPS Only, đặt min TLS 1.2.',
                'Cấu hình backup vào storage account, chạy backup tay, thử restore vào slot mới.',
                'Tạo VNet + subnet, bật VNet Integration — hiểu chiều outbound.',
                'Đặt Access Restriction chặn mọi IP trừ IP bạn → mở web từ 4G bị chặn.',
            ]
        },
        links: [
            { label: 'Custom domain & TLS', url: 'https://learn.microsoft.com/azure/app-service/app-service-web-tutorial-custom-domain' },
            { label: 'Backup', url: 'https://learn.microsoft.com/azure/app-service/manage-backup' },
            { label: 'Networking features', url: 'https://learn.microsoft.com/azure/app-service/networking-features' },
        ],
    },
    {
        day: 40, phase: 3, type: 'quiz',
        title: '🔁 Quiz: Containers & App Service (ngày 35–39)',
        summary: '5 câu ACI/ACA, plan tier, slot swap và networking — chốt trọn mảng Compute.',
        goals: ['Củng cố ngày 35–39', 'Nhớ: scale-to-zero, sticky setting, VNet integration chiều outbound'],
        sections: [],
        quiz: [
            {
                q: 'Chạy 1 container job xử lý ảnh 5 phút rồi thôi, không quản server. Dịch vụ nào?',
                opts: ['AKS', 'ACI với restart policy Never', 'App Service plan Basic'],
                ok: 1, why: 'ACI: đưa image là chạy, tính tiền theo giây, job một lần → Never. AKS quá nặng cho việc này.'
            },
            {
                q: 'API container cả đêm không request, muốn KHÔNG tốn tiền lúc rảnh. Chọn gì?',
                opts: ['ACI chạy 24/7', 'Container Apps min replicas = 0', 'App Service Free tier'],
                ok: 1, why: 'Container Apps scale-to-zero (KEDA). ACI không tự scale; Free tier không cho container production.'
            },
            {
                q: 'Web app cần deployment slots + autoscale với chi phí thấp nhất. Tier nào?',
                opts: ['Basic B1', 'Standard S1', 'Free F1'],
                ok: 1, why: 'Slots + autoscale từ Standard. Basic chỉ manual scale 3, không slot.'
            },
            {
                q: 'Swap staging ↔ production. Connection string đánh dấu "slot setting" sẽ thế nào?',
                opts: ['Đổi theo code sang slot kia', 'Ở LẠI slot cũ — không swap', 'Bị xoá'],
                ok: 1, why: 'Sticky setting ở lại slot: staging giữ DB test, production giữ DB prod — chủ đích của thiết kế.'
            },
            {
                q: 'App Service cần gọi SQL trên VM trong VNet. Bật gì?',
                opts: ['Private Endpoint', 'VNet Integration', 'Access Restriction'],
                ok: 1, why: 'App gọi RA ngoài vào VNet = outbound → VNet Integration. Private Endpoint là chiều NGƯỢC (vào app).'
            },
        ],
        commands: [], examTips: [], links: [],
    },
    {
        day: 41, phase: 3, type: 'lab',
        title: 'Lab tổng hợp Compute: chọn đúng dịch vụ cho đúng việc',
        summary: 'Cây quyết định VM vs ACI vs Container Apps vs App Service — kỹ năng thiết kế mà case study kiểm tra.',
        goals: ['Luyện đọc yêu cầu → chọn compute', 'Dựng mini-system trộn nhiều loại compute'],
        sections: [
            {
                h: 'Cây quyết định', table: {
                    head: ['Yêu cầu', 'Chọn', 'Vì sao'],
                    rows: [
                        ['Cần toàn quyền OS, phần mềm legacy, domain join', 'VM (+ set/zone)', 'IaaS kiểm soát sâu nhất'],
                        ['Web/API chuẩn, muốn Microsoft lo OS, có slot', 'App Service', 'PaaS web đầy đủ tính năng'],
                        ['Container job ngắn, burst, không scale phức tạp', 'ACI', 'Nhanh, rẻ theo giây'],
                        ['Microservices container, scale theo event về 0', 'Container Apps', 'KEDA serverless container'],
                        ['Team cần Kubernetes thật, hệ lớn', 'AKS', 'Toàn quyền orchestration (ngoài trọng tâm 104)'],
                        ['Batch HPC hàng nghìn node', 'Azure Batch', 'Điều phối job quy mô lớn'],
                    ],
                }
            },
            {
                h: 'Kịch bản mini-system Contoso Shop', body: [
                    'Web storefront (App Service S1 + slot staging) → gọi API nội bộ (Container Apps trong env có VNet) → API đọc SQL trên VM (VNet Integration từ App Service, private ingress cho ACA) → job resize ảnh mỗi đêm (ACI Never, trigger bởi Logic App) → tất cả image trong ACR.',
                    'Yêu cầu thêm: web tier SLA cao (autoscale 2–5), API scale về 0 ban đêm, VM SQL dùng Premium SSD + backup (ngày 56).',
                ]
            },
            {
                h: 'Checklist tự kiểm', body: [
                    '☐ Giải thích được VÌ SAO mỗi thành phần chọn dịch vụ đó (không chọn theo quen)?',
                    '☐ Web deploy qua slot swap không downtime?',
                    '☐ API replicas = 0 khi không tải?',
                    '☐ Job ACI chạy xong tự dừng, không tính tiền tiếp?',
                    '☐ Ước lượng được chi phí tương đối từng phần?',
                ]
            },
        ],
        commands: [],
        examTips: [
            'Case study compute: gạch chân từ khoá — "toàn quyền OS" → VM; "không quản server" → PaaS/serverless; "scale về 0" → ACA/Functions.',
            'Đừng chọn AKS khi đề chỉ cần 1 container — over-engineering là đáp án sai.',
        ],
        lab: {
            title: 'Dựng Contoso Shop mini', steps: [
                'Dựng 4 thành phần theo kịch bản (có thể đơn giản hoá code).',
                'Nối network: VNet Integration + ACA env VNet.',
                'Chạy job ACI thủ công, xem tự dừng.',
                'Điền bảng "vì sao chọn" cho từng thành phần bằng lời của bạn.',
                'Dọn dẹp toàn bộ RG.',
            ]
        },
        links: [
            { label: 'Choose a compute service', url: 'https://learn.microsoft.com/azure/architecture/guide/technology-choices/compute-decision-tree' },
            { label: 'AZ-104 labs chính chủ', url: 'https://github.com/MicrosoftLearning/AZ-104-MicrosoftAzureAdministrator' },
        ],
    }
);