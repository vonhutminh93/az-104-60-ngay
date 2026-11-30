/* Giai đoạn 5 · Monitor & Maintain — 10–15% (Ngày 53–58) */
window.DAYS = window.DAYS || [];
window.DAYS.push(
    {
        day: 53, phase: 5, type: 'lesson',
        title: 'Azure Monitor: metrics vs logs, Log Analytics & KQL',
        summary: 'Trung tâm quan sát: metrics (số theo thời gian) vs logs (bản ghi chi tiết). Viết KQL đầu tiên để hỏi dữ liệu.',
        goals: [
            'Phân biệt metrics/logs và nơi lưu (platform vs Log Analytics workspace)',
            'Cấu hình Data Collection Rule đưa log VM về workspace',
            'Viết 3 truy vấn KQL cơ bản',
        ],
        sections: [
            {
                h: 'Hai loại dữ liệu', table: {
                    head: ['', 'Metrics', 'Logs'],
                    rows: [
                        ['Dạng', 'Số đo theo thời gian (CPU %, IOPS)', 'Bản ghi sự kiện chi tiết (ai, gì, lúc nào)'],
                        ['Lưu', 'Platform — tự có, giữ 93 ngày', 'Log Analytics workspace (bạn tạo)'],
                        ['Hỏi bằng', 'Metric charts, alert nhanh', 'KQL query'],
                        ['Ví dụ', 'VM CPU trung bình 5 phút', 'Event ID 4625 — đăng nhập fail lúc 3h sáng từ IP nào'],
                    ],
                }, body: [
                    'Nguồn log: <strong>Activity Log</strong> (control plane — ai tạo/xoá/sửa tài nguyên, tự có), resource logs (data plane — phải bật diagnostic settings), VM guest (qua agent), app (Application Insights).',
                    '<strong>Diagnostic settings</strong>: mỗi resource cấu hình gửi log/metric tới workspace / storage / Event Hub. Không bật = không có log để hỏi.',
                ]
            },
            {
                h: 'Log Analytics workspace & DCR', body: [
                    'Workspace = kho log trung tâm (chọn region, tính tiền theo GB ingest). Nhiều VM/app đổ về một workspace để hỏi chéo.',
                    '<strong>Azure Monitor Agent (AMA)</strong> cài trên VM + <strong>Data Collection Rule (DCR)</strong> định nghĩa thu gì (event log nào, syslog facility nào, performance counter nào) → workspace nào. Thay thế Log Analytics agent cũ (MMA — đã retire).',
                ]
            },
            {
                h: 'KQL — 3 câu đầu tiên', body: [
                    'Kusto Query Language: bảng | lọc | tổng hợp. Pipeline đọc trái qua phải như bash.',
                ]
            },
        ],
        commands: [
            { label: 'KQL: heartbeat VM 1 giờ qua', code: 'Heartbeat\n| where TimeGenerated > ago(1h)\n| summarize count() by Computer' },
            { label: 'KQL: top 10 event lỗi', code: 'Event\n| where EventLevelName == "Error"\n| summarize soLan = count() by Computer, EventID\n| top 10 by soLan desc' },
            { label: 'KQL: ai xoá tài nguyên hôm nay', code: 'AzureActivity\n| where OperationNameValue has "DELETE" and ActivityStatusValue == "Success"\n| project TimeGenerated, Caller, _ResourceId\n| order by TimeGenerated desc' },
            { label: 'Tạo workspace + cài AMA', code: 'az monitor log-analytics workspace create -g rg-demo --name law-contoso\naz vm extension set -g rg-demo --vm-name vm1 \\\n  --name AzureMonitorWindowsAgent --publisher Microsoft.Azure.Monitor' },
        ],
        examTips: [
            'Metrics tự có 93 ngày; logs phải bật diagnostic settings + workspace.',
            'Activity Log = control plane (ai sửa tài nguyên); guest log cần AMA + DCR.',
            'DCR quyết định THU GÌ — agent chỉ là ống dẫn.',
            'KQL: where lọc, summarize nhóm, project chọn cột, top lấy đầu.',
            'Alert metric nhanh (1 phút); alert log query chạy theo chu kỳ (tốn tiền query).',
        ],
        lab: {
            title: 'Hỏi dữ liệu lần đầu', steps: [
                'Tạo workspace, bật diagnostic settings Activity Log → workspace.',
                'Xoá 1 tài nguyên thử → query AzureActivity tìm thủ phạm.',
                'Cài AMA cho VM + DCR thu performance counter.',
                'Chạy 3 query mẫu trong Logs, sửa ago(1h) thành ago(1d).',
                'Vẽ chart CPU từ Perf table bằng render timechart.',
            ]
        },
        links: [
            { label: 'Azure Monitor overview', url: 'https://learn.microsoft.com/azure/azure-monitor/overview' },
            { label: 'KQL quickstart', url: 'https://learn.microsoft.com/azure/azure-monitor/logs/log-query-overview' },
            { label: 'Data collection rules', url: 'https://learn.microsoft.com/azure/azure-monitor/essentials/data-collection-rule-overview' },
        ],
    },
    {
        day: 54, phase: 5, type: 'lesson',
        title: 'Alerts: rule, action group & processing rule',
        summary: 'Metric vượt ngưỡng → alert fires → action group gửi email/SMS/webhook. Processing rule chặn ồn ngoài giờ.',
        goals: [
            'Tạo metric alert CPU > 80% với aggregation đúng',
            'Tạo action group: email, SMS, webhook, runbook',
            'Hiểu alert states và alert processing rules (suppression)',
        ],
        sections: [
            {
                h: 'Cấu trúc alert', body: [
                    '<strong>Alert rule</strong> = target (resource) + condition (signal + logic) + actions (action group) + severity (0–4).',
                    'Signal types: <strong>metric</strong> (CPU, disk...), <strong>log query</strong> (KQL trả số dòng), <strong>activity log</strong> (sự kiện control plane như VM bị xoá), Service Health.',
                    'Metric alert: chọn aggregation (Average/Maximum/Total...), operator, threshold, và <strong>period/frequency</strong> (vd Average 5 phút > 80%, kiểm mỗi 1 phút). Dimension để chia theo instance/disk.',
                ]
            },
            {
                h: 'Action group — làm gì khi cháy', table: {
                    head: ['Action', 'Ghi chú'],
                    rows: [
                        ['Email / SMS / Push / Voice', 'Gửi người — SMS có rate limit'],
                        ['Webhook', 'Gọi API hệ thống khác (Teams, PagerDuty)'],
                        ['Automation Runbook', 'Tự sửa: restart VM, scale out'],
                        ['Azure Function / Logic App', 'Xử lý tuỳ biến / quy trình nhiều bước'],
                        ['ITSM / Secure webhook', 'Nối hệ thống ticket'],
                    ],
                }, body: [
                    'Một action group tái sử dụng cho nhiều alert rule. Rate limit: email 100/giờ, SMS 12/giờ... — thiết kế đừng spam.',
                ]
            },
            {
                h: 'Alert states & processing rules', body: [
                    'Stateful alert: <strong>Fired → Acknowledged → Closed</strong>. Metric alert tự resolve khi điều kiện hết; user ack để ghi nhận đang xử lý.',
                    '<strong>Alert processing rules</strong> (trước gọi action rules): THÊM/BỚT action group theo điều kiện, hoặc <strong>suppress</strong> (chặn notification) ngoài giờ / lúc bảo trì — alert vẫn fires nhưng không gửi ồn ào.',
                    'Khác nhau: sửa alert rule = đổi điều kiện cháy; processing rule = đổi cách xử lý SAU khi cháy.',
                ]
            },
        ],
        commands: [
            { label: 'Action group email', code: 'az monitor action-group create -g rg-demo --name ag-oncall \\\n  --short-name oncall --action email admin an@contoso.com' },
            { label: 'Metric alert CPU > 80%', code: 'az monitor metrics alert create -g rg-demo --name cpu-cao \\\n  --scopes <vm-id> --condition "avg Percentage CPU > 80" \\\n  --window-size 5m --evaluation-frequency 1m \\\n  --action ag-oncall --severity 2' },
            { label: 'Suppress ngoài giờ (processing rule)', code: 'az monitor alert-processing-rule create -g rg-demo --name im-lang-dem \\\n  --scopes <sub-id> --rule-type RemoveAllActionGroups \\\n  --schedule-recurrence-type Daily --schedule-start-time 22:00 --schedule-end-time 06:00' },
        ],
        examTips: [
            'Metric alert cần aggregation + window + frequency — đọc kỹ đề cho thông số nào.',
            'Suppress notification lúc bảo trì → alert processing rule (không phải sửa alert rule).',
            'Action group tái sử dụng nhiều rule; SMS/email có rate limit.',
            'Activity log alert: bắt sự kiện "VM deleted" — control plane.',
            'Alert log query tốn tiền query theo frequency — cân nhắc.',
        ],
        lab: {
            title: 'Chuông báo CPU', steps: [
                'Tạo action group gửi email bạn.',
                'Tạo metric alert CPU avg 5m > 80% cho VM.',
                'Đốt CPU bằng stress → chờ alert fired → nhận mail.',
                'Acknowledge alert trong portal, tắt stress → tự resolved.',
                'Tạo processing rule suppress 22h–6h → đốt CPU ban đêm (hoặc giả lập lịch) → không mail.',
            ]
        },
        links: [
            { label: 'Alerts overview', url: 'https://learn.microsoft.com/azure/azure-monitor/alerts/alerts-overview' },
            { label: 'Action groups', url: 'https://learn.microsoft.com/azure/azure-monitor/alerts/action-groups' },
            { label: 'Processing rules', url: 'https://learn.microsoft.com/azure/azure-monitor/alerts/alerts-processing-rules' },
        ],
    },
    {
        day: 55, phase: 5, type: 'lesson',
        title: 'VM Insights & Network Watcher',
        summary: 'Giám sát sâu VM (process, dependency map) và bộ đồ nghề chẩn đoán mạng: topology, connection monitor, packet capture.',
        goals: [
            'Bật VM Insights (AMA + DCR) đọc map dependency',
            'Dùng Connection Monitor theo dõi kết nối liên tục',
            'Biết Network Watcher có gì: topology, NSG diagnostics, packet capture',
        ],
        sections: [
            {
                h: 'VM Insights', body: [
                    'Bật 1 chạm: cài AMA + DCR chuẩn → thu performance, event, và <strong>dependency map</strong> (process nào đang nối đi đâu — nhờ Dependency Agent).',
                    'Xem trong Monitor → Virtual Machines: biểu đồ CPU/memory/disk theo máy, tab Map vẽ process + kết nối ra ngoài (phát hiện VM gọi IP lạ!).',
                    'Health model: đánh giá máy theo ngưỡng có sẵn, lọc fleet hàng trăm VM theo sức khoẻ.',
                ]
            },
            {
                h: 'Network Watcher — hộp đồ nghề mạng', table: {
                    head: ['Công cụ', 'Trả lời câu hỏi'],
                    rows: [
                        ['Topology', 'Mạng region này trông thế nào (vẽ tự động)'],
                        ['IP flow verify', 'Gói này bị NSG chặn không, rule nào (ngày 45)'],
                        ['Next hop', 'Gói đi đường nào (ngày 46)'],
                        ['Effective routes / NSG', 'Bảng routing/NSG hợp nhất của NIC'],
                        ['Connection Monitor', 'Kết nối A→B còn sống không, độ trễ bao nhiêu — THEO DÕI LIÊN TỤC'],
                        ['NSG flow logs', 'Lịch sử mọi kết nối qua NSG (audit)'],
                        ['Packet capture', 'Bắt gói tin trên VM để phân tích sâu (Wireshark)'],
                        ['Connection troubleshoot', 'Test tức thời TCP ping A→B + chẩn đoán'],
                    ],
                }, body: [
                    'Connection Monitor khác connection troubleshoot: monitor chạy LIÊN TỤC theo chu kỳ (alert khi đứt/latency cao), troubleshoot là test MỘT LẦN tại chỗ.',
                    'Network Watcher tự bật theo region khi có VNet — công cụ miễn phí phần lớn, flow logs/capture tốn tiền storage.',
                ]
            },
        ],
        commands: [
            { label: 'Bật VM Insights (CLI rút gọn)', code: 'az monitor data-collection rule create ... # portal: Monitor → VMs → Enable Insights (nhanh hơn)' },
            { label: 'Connection troubleshoot tức thời', code: 'az network watcher run-configuration-diagnostic -g rg-demo \\\n  --resource <vm-id> --direction Inbound --protocol TCP \\\n  --source 10.0.1.4 --destination 10.0.2.4 --port 1433' },
            { label: 'Packet capture', code: 'az network watcher packet-capture create -g rg-demo --vm vm1 \\\n  --name cap1 --storage-account <st-id> --time-limit 300' },
        ],
        examTips: [
            'Theo dõi kết nối LIÊN TỤC + alert → Connection Monitor; test một lần → connection troubleshoot.',
            'Map process/kết nối của VM → VM Insights + Dependency Agent.',
            'Bắt gói tin phân tích sâu → packet capture (lưu storage).',
            'Topology vẽ tự động theo region — không cần cấu hình.',
        ],
        lab: {
            title: 'Soi VM & mạng', steps: [
                'Bật Insights cho VM, chạy vài app, xem Map hiện process.',
                'Mở Topology region — đối chiếu với mạng bạn dựng.',
                'Tạo Connection Monitor VM-web → VM-db port 1433, tắt db → alert đứt.',
                'Chạy packet capture 60s, tải file về mở Wireshark (nếu có).',
            ]
        },
        links: [
            { label: 'VM Insights', url: 'https://learn.microsoft.com/azure/azure-monitor/vm/vminsights-overview' },
            { label: 'Network Watcher', url: 'https://learn.microsoft.com/azure/network-watcher/network-watcher-overview' },
            { label: 'Connection Monitor', url: 'https://learn.microsoft.com/azure/network-watcher/connection-monitor-overview' },
        ],
    },
    {
        day: 56, phase: 5, type: 'lesson',
        title: 'Azure Backup: vault, policy & restore',
        summary: 'Backup VM/file/SQL vào vault theo policy; restore nguyên máy, từng file, hoặc sang máy khác. Khác Site Recovery ở mục đích.',
        goals: [
            'Tạo Recovery Services vault / Backup vault đúng loại',
            'Cấu hình backup policy (schedule + retention) và backup ngay',
            'Restore: nguyên VM, disk, file-level, cross-region',
        ],
        sections: [
            {
                h: 'Hai loại vault', table: {
                    head: ['Vault', 'Backup cho'],
                    rows: [
                        ['Recovery Services vault', 'VM, SQL/SAP trong VM, Azure Files, MARS agent (máy on-prem), Site Recovery'],
                        ['Backup vault', 'Blob (operational), PostgreSQL, Disk, các datasource mới'],
                    ],
                }, body: [
                    'Vault phải KHÁC region với tài nguyên nếu muốn sống sót region chết (Azure Files/VM backup cross-region có điều kiện riêng). Vault redundancy: LRS mặc định, đổi GRS trước khi có backup item.',
                ]
            },
            {
                h: 'Backup VM hoạt động', body: [
                    'Lần đầu: snapshot toàn bộ disk → vault. Sau đó: <strong>incremental</strong> (chỉ phần đổi) — nhanh, tiết kiệm. Windows dùng VSS cho app-consistent; Linux cần pre/post script cho app-consistent.',
                    '<strong>Policy</strong>: schedule (hằng ngày, tối đa nhiều lần/ngày với Enhanced policy) + retention (ngày/tuần/tháng/năm). Gán policy cho VM; đổi policy áp lại lịch.',
                    'Soft delete vault: backup bị xoá giữ thêm 14 ngày (bật mặc định) — chống phá hoại/ransomware.',
                ]
            },
            {
                h: 'Các kiểu restore', table: {
                    head: ['Kiểu', 'Dùng khi'],
                    rows: [
                        ['Create new VM / Replace existing', 'Máy chết hẳn / hỏng nặng'],
                        ['Restore disks → tự dựng VM', 'Cần tuỳ chỉnh lúc dựng lại'],
                        ['File-level recovery', 'Chỉ mất vài file — mount ổ backup, copy file về (không restore cả máy)'],
                        ['Cross-region restore', 'Region chính thảm hoạ (bật CRR, GRS vault)'],
                        ['Selective disk restore', 'Chỉ cần data disk, bỏ OS disk'],
                    ],
                }
            },
        ],
        commands: [
            { label: 'Tạo vault + bật backup VM', code: 'az backup vault create -g rg-demo --name rsv-contoso --location southeastasia\naz backup protection enable-for-vm -g rg-demo --vault-name rsv-contoso \\\n  --vm vm1 --policy-name DefaultPolicy' },
            { label: 'Backup ngay lập tức', code: 'az backup protection backup-now -g rg-demo --vault-name rsv-contoso \\\n  --container-name vm1 --item-name vm1 --retain-until 30-12-2026' },
            { label: 'Xem job & restore point', code: 'az backup job list -g rg-demo --vault-name rsv-contoso -o table\naz backup recoverypoint list -g rg-demo --vault-name rsv-contoso \\\n  --container-name vm1 --item-name vm1 -o table' },
        ],
        examTips: [
            'Mất vài file → file-level recovery (không restore cả VM).',
            'Backup = chống mất dữ liệu (RPO giờ/ngày); Site Recovery = chống chết region (RPO phút) — ngày 57.',
            'Backup blob/disk → Backup vault; VM/Files/MARS → Recovery Services vault.',
            'Đổi vault sang GRS phải TRƯỚC khi có backup item.',
            'Enhanced policy mới backup nhiều lần/ngày.',
        ],
        lab: {
            title: 'Backup & cứu file', steps: [
                'Tạo RSV, bật backup vm1 với policy ngày.',
                'Backup now, chờ job xong.',
                'Tạo file quan trọng, backup lần 2, xoá file.',
                'File-level recovery: tải script mount ổ, copy file về.',
                'Thử restore thành VM mới (rồi xoá ngay cho đỡ tiền).',
            ]
        },
        links: [
            { label: 'Azure Backup overview', url: 'https://learn.microsoft.com/azure/backup/backup-overview' },
            { label: 'Backup VM', url: 'https://learn.microsoft.com/azure/backup/backup-azure-vms-introduction' },
            { label: 'File recovery', url: 'https://learn.microsoft.com/azure/backup/backup-azure-vms-automation' },
        ],
    },
    {
        day: 57, phase: 5, type: 'lesson',
        title: 'Azure Site Recovery: replicate, failover & failback',
        summary: 'DR thật sự: nhân bản VM liên tục sang region khác, region chính chết thì bật máy bên kia trong phút. Test không gián đoạn.',
        goals: [
            'Phân biệt Backup vs Site Recovery (RPO/RTO)',
            'Cấu hình replication VM sang region phụ',
            'Test failover, failover thật, failback — đúng thứ tự',
        ],
        sections: [
            {
                h: 'Backup vs Site Recovery', table: {
                    head: ['', 'Azure Backup', 'Site Recovery (ASR)'],
                    rows: [
                        ['Chống', 'Mất/hỏng dữ liệu', 'Chết cả region/site'],
                        ['Cơ chế', 'Snapshot theo lịch vào vault', 'Replicate LIÊN TỤC sang region phụ'],
                        ['RPO (mất bao nhiêu dữ liệu)', 'Giờ–ngày (từ backup cuối)', 'Phút (crash-consistent ~1h, app-consistent tuỳ chỉnh)'],
                        ['RTO (bao lâu sống lại)', 'Giờ (restore)', 'Phút (bật VM đã replicate)'],
                        ['Chi phí', 'Theo dung lượng backup', 'Theo instance replicate + storage'],
                    ],
                }
            },
            {
                h: 'Cấu hình replication', body: [
                    'ASR trong Recovery Services vault: chọn source region → target region → tạo tự động target RG/VNet/cache storage → cài Mobility Service agent trên VM → replicate disk liên tục.',
                    '<strong>Recovery plan</strong>: kịch bản bật máy theo THỨ TỰ (DB trước, app sau, web cuối) + script/runbook tuỳ chỉnh giữa các bước — orchestration cho hệ nhiều tầng.',
                ]
            },
            {
                h: 'Ba thao tác vòng đời', body: [
                    '<strong>Test failover</strong>: dựng bản sao trong VNet TEST riêng, KHÔNG đụng production — diễn tập DR định kỳ (compliance yêu cầu). Xoá test sau khi xong.',
                    '<strong>Failover</strong>: region chính chết → bật VM ở region phụ từ recovery point chọn trước (latest/app-consistent). Có commit để chốt.',
                    '<strong>Failback</strong>: region chính sống lại → re-protect chiều ngược (phụ → chính), replicate thay đổi về, failover về chính, tắt chiều ngược. Nhiều bước — đề thích hỏi thứ tự.',
                ]
            },
        ],
        commands: [
            { label: 'Bật replication (rút gọn — portal dễ hơn)', code: 'az site-recovery ... # CLI ASR phức tạp; thi AZ-104 chủ yếu hỏi khái niệm + portal flow' },
            { label: 'Xem trạng thái replicate', code: 'az backup ... # portal: RSV → Site Recovery → Replicated items → health/RPO' },
        ],
        examTips: [
            'RPO phút + RTO phút + region chết → ASR (Backup không đạt RPO phút).',
            'Diễn tập DR không đụng production → Test failover (VNet riêng).',
            'Recovery plan = thứ tự bật máy nhiều tầng.',
            'Failback cần re-protect chiều ngược TRƯỚC.',
            'ASR replicate cả VM (disk + config); Backup chỉ dữ liệu.',
        ],
        lab: {
            title: 'Diễn tập thảm hoạ', steps: [
                'RSV → Site Recovery → enable replication vm1 sang Japan East.',
                'Chờ initial sync xong, xem RPO hiện tại.',
                'Test failover vào VNet test → SSH máy test kiểm tra → cleanup.',
                'Vẽ recovery plan 3 tầng DB→app→web trên giấy.',
                'Đọc flow failback trong docs, ghi thứ tự 4 bước.',
            ]
        },
        links: [
            { label: 'ASR overview', url: 'https://learn.microsoft.com/azure/site-recovery/site-recovery-overview' },
            { label: 'Azure-to-Azure replication', url: 'https://learn.microsoft.com/azure/site-recovery/azure-to-azure-architecture' },
            { label: 'Recovery plans', url: 'https://learn.microsoft.com/azure/site-recovery/recovery-plan-overview' },
        ],
    },
    {
        day: 58, phase: 5, type: 'quiz',
        title: '🔁 Quiz: Chốt Monitor & Maintain (ngày 53–57)',
        summary: '5 câu metrics/logs, alert, watcher, backup vs ASR — mảnh cuối của kiến thức đề thi.',
        goals: ['Củng cố ngày 53–57', 'Nhớ RPO/RTO và các cặp dễ nhầm'],
        sections: [],
        quiz: [
            {
                q: 'Muốn biết AI đã xoá VM lúc 2h sáng. Nguồn dữ liệu nào?',
                opts: ['Metrics CPU', 'Activity Log (đưa về workspace hỏi KQL)', 'NSG flow logs'],
                ok: 1, why: 'Xoá tài nguyên = control plane event → Activity Log ghi Caller. Metrics là số đo; flow logs là kết nối mạng.'
            },
            {
                q: 'Đêm bảo trì, muốn alert vẫn fires nhưng KHÔNG gửi email ồn ào. Dùng gì?',
                opts: ['Xoá alert rule', 'Alert processing rule — suppress theo lịch', 'Tắt action group vĩnh viễn'],
                ok: 1, why: 'Processing rule suppress notification theo lịch/điều kiện — alert vẫn ghi nhận, hết lịch lại gửi bình thường.'
            },
            {
                q: 'Theo dõi LIÊN TỤC kết nối web→db, alert khi độ trễ > 100ms. Công cụ?',
                opts: ['Connection troubleshoot', 'Connection Monitor', 'IP flow verify'],
                ok: 1, why: 'Monitor chạy liên tục + alert. Troubleshoot/verify là test một lần.'
            },
            {
                q: 'Chỉ mất 3 file trong VM, muốn lấy lại nhanh nhất không đụng máy đang chạy.',
                opts: ['Restore nguyên VM', 'File-level recovery từ backup', 'ASR failover'],
                ok: 1, why: 'File-level: mount ổ backup, copy file về — máy production chạy bình thường.'
            },
            {
                q: 'Yêu cầu: region chính chết, hệ sống lại trong 5 phút, mất tối đa 5 phút dữ liệu. Chọn gì?',
                opts: ['Azure Backup GRS', 'Azure Site Recovery', 'VM availability zone'],
                ok: 1, why: 'RTO/RTO phút = ASR replicate liên tục. Backup RPO giờ/ngày. Zone chỉ trong 1 region.'
            },
        ],
        commands: [], examTips: [], links: [],
    }
);