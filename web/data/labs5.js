/* LABS chi tiết — Ngày 53–60 (Monitor & Maintain + Về đích) */
window.LABS = window.LABS || {};

window.LABS[53] = {
    title: 'Log Analytics workspace & KQL đầu tiên',
    intro: 'Mục tiêu: dựng workspace, đổ Activity Log vào, viết 3 câu KQL.',
    tasks: [
        {
            t: 'Tạo workspace', time: '6 phút',
            cmds: [{ label: 'Workspace', code: 'az group create -n rg-mon -l southeastasia\naz monitor log-analytics workspace create -g rg-mon -n law-az104' }],
            expect: 'Workspace Provisioning succeeded.',
        },
        {
            t: 'Đổ Activity Log vào workspace', time: '8 phút',
            do: ['Portal → Activity log → Diagnostics settings → Add → gửi tới law-az104 (check Audit + Alert + Administrative).'],
            expect: 'Từ giờ mọi thao tác control plane được ghi vào bảng AzureActivity.',
        },
        {
            t: 'Gây sự kiện rồi truy vấn', time: '10 phút',
            do: ['Tạo + xoá 1 resource group nhỏ → mở Logs → chạy query.'],
            cmds: [{ label: 'KQL ai vừa xoá', code: 'AzureActivity\n| where OperationNameValue has "DELETE" and ActivityStatusValue == "Succeeded"\n| project TimeGenerated, Caller, OperationNameValue, ResourceGroup\n| order by TimeGenerated desc | take 10' }],
            expect: 'Thấy dòng ghi tên bạn (Caller) vừa xoá RG.',
            warn: 'Log xuất hiện sau ~5–15 phút, không tức thì.',
        },
        {
            t: 'Query metric & log VM', time: '8 phút',
            do: ['Cài AMA + DCR cho 1 VM (hoặc bật VM Insights) → query Perf.'],
            cmds: [{ label: 'Top CPU', code: 'Perf\n| where ObjectName == "Processor" and CounterName == "% Processor Time"\n| summarize avgCPU = avg(CounterValue) by Computer | top 5 by avgCPU desc' }],
            expect: 'Có số liệu CPU từ VM.',
        },
    ],
    checklist: ['Workspace nhận Activity Log.', 'Viết được KQL where→project→order→take.', 'Phân biệt metrics (tự có) vs logs (phải bật).'],
    cleanup: ['Giữ rg-mon cho ngày 54.'],
};

window.LABS[54] = {
    title: 'Alert CPU + suppress ngoài giờ',
    intro: 'Mục tiêu: dựng chuông báo, rồi chứng minh alert processing rule chặn notification.',
    prereq: ['1 VM Linux + law-az104 từ ngày 53.'],
    tasks: [
        {
            t: 'Action group', time: '6 phút',
            do: ['Monitor → Alerts → Action groups → tạo gửi email bạn.'],
            cmds: [{ label: 'CLI', code: 'az monitor action-group create -g rg-mon --name ag-oncall \\\n  --short-name oncall --action email admin ban@email.com' }],
            expect: 'Action group tạo xong.',
        },
        {
            t: 'Metric alert CPU > 80%', time: '8 phút',
            do: ['Chọn VM → Alert rule → metric Percentage CPU, avg 5 min > 80, gắn action group.'],
            cmds: [{ label: 'CLI', code: 'VM=$(az vm list -d -o tsv --query "[0].id")\naz monitor metrics alert create -g rg-mon --name cpu-cao \\\n  --scopes $VM --condition "avg Percentage CPU > 80" \\\n  --window-size 5m --evaluation-frequency 1m --action ag-oncall' }],
            expect: 'Rule tạo xong.',
        },
        {
            t: 'Kích hoạt alert', time: '12 phút',
            do: ['SSH VM → chạy stress đốt CPU → chờ mail tới → xem Alert in Monitor.'],
            cmds: [{ label: 'Đốt CPU', code: 'sudo apt-get install -y stress-ng && stress-ng --cpu 4 --timeout 600s' }],
            expect: 'Nhận email "cpu-cao fired". Tắt stress → alert tự resolved.',
            warn: 'Chờ 5–10 phút do window 5m + evaluation. Kiên nhẫn.',
        },
        {
            t: 'Processing rule suppress', time: '8 phút',
            do: ['Tạo alert processing rule RemoveAllActionGroups theo khung giờ → đốt CPU lại trong khung đó → không mail.'],
            expect: 'Alert vẫn fires (ghi nhận) nhưng KHÔNG gửi — suppress notification.',
        },
    ],
    checklist: ['Alert bắn email khi CPU cao.', 'Self-resolved khi hạ.', 'Processing rule chặn notification theo lịch.'],
    cleanup: ['Tắt stress. Giữ rg-mon cho ngày 55.'],
};

window.LABS[55] = {
    title: 'VM Insights & Network Watcher',
    intro: 'Mục tiêu: bật Insights thấy map, dùng Connection Monitor theo dõi liên tục.',
    tasks: [
        {
            t: 'Bật VM Insights', time: '10 phút',
            do: ['Monitor → Virtual machines → Enable Insights (chọn workspace law-az104) → Enable.'],
            expect: 'Agent AMA cài + DCR áp. Sau ~15 phút thấy CPU/memory chart + tab Map.',
        },
        {
            t: 'Xem dependency map', time: '8 phút',
            do: ['VM → Insights → Map. Chạy vài kết nối từ VM (curl web).'],
            expect: 'Map vẽ process và kết nối ra ngoài của VM.',
            warn: 'Cần thêm Dependency Agent mới thấy tiến trình chi tiết.',
        },
        {
            t: 'Connection Monitor', time: '12 phút',
            do: ['Network Watcher → Connection monitor → tạo test TCP từ VM-A tới VM-B port 80, chu kỳ 1 phút.'],
            expect: 'Bảng hiện status Available/Unavailable + độ trễ theo thời gian.',
            cmds: [{ label: 'Test 1 lần để so', code: 'az network watcher connection-troubleshoot -g rg-net \\\n  --source vm-lb1 --dest 10.0.1.5 --protocol Tcp --r-port 80' }],
            expect: 'Thấy khác nhau: troubleshoot = 1 lần; monitor = liên tục + alert.',
        },
        {
            t: 'Topology', time: '4 phút',
            do: ['Network Watcher → Topology → chọn vnet-app.'],
            expect: 'Sơ đồ tự vẽ VNet/subnet/NIC/NSG.',
        },
    ],
    checklist: ['Insights có chart + map.', 'Connection Monitor chạy nền, báo khi đứt.', 'Topology vẽ tự động.'],
    cleanup: ['Giữ rg-mon. Deallocate VM.'],
};

window.LABS[56] = {
    title: 'Backup VM rồi cứu bằng file-level recovery',
    intro: 'Mục tiêu: backup, xoá file, và lấy lại file mà KHÔNG restore cả máy.',
    prereq: ['1 VM (Windows dễ test file-level hơn, hoặc Linux).'],
    tasks: [
        {
            t: 'Tạo vault + bật backup', time: '12 phút',
            do: ['Search "Recovery Services vaults" → tạo (region KHÁC nơi bạn hay dùng càng tốt) → Backup → chọn VM.'],
            cmds: [{ label: 'CLI', code: 'az backup vault create -g rg-mon --name rsv-az104 --location southeastasia\naz backup protection enable-for-vm -g rg-mon --vault-name rsv-az104 \\\n  --vm <ten-vm> --policy-name DefaultPolicy' },
            { label: 'Backup ngay', code: 'az backup protection backup-now -g rg-mon --vault-name rsv-az104 \\\n  --container-name <ten-vm> --item-name <ten-vm> \\\n  --retain-until 31-12-2026' }],
            expect: 'Job backup Completed, có recovery point.',
            warn: 'Lần đầu chạy mất ~15–30 phút (snapshot toàn bộ disk).',
        },
        {
            t: 'Gây hoạ', time: '5 phút',
            do: ['SSH/RDP vào VM → tạo file quan trong.txt, backup lần 2, rồi XOÁ file.'],
            expect: 'File mất trên VM.',
        },
        {
            t: 'File-level recovery', time: '12 phút',
            do: [
                'Recovery Services vault → Backup items → VM → File Recovery.',
                'Chọn recovery point → Download script (LSR) → chạy trên VM → mở ổ mount → copy file về.',
            ],
            expect: 'Lấy lại đúng 1 file, VM không bị đụng → đây là điểm mạnh của file-level recovery.',
        },
        {
            t: 'Restore nguyên VM (test ở chế độ dry)', time: '8 phút',
            do: ['Thử Restore → "Create new" vào RG khác → xem tiến trình → xoá ngay VM restore.'],
            expect: 'VM dựng lại từ backup chạy được.',
        },
    ],
    checklist: ['Vault + backup policy hoạt động.', 'File-level recovery cứu 1 file.', 'Restore nguyên VM tạo được máy mới.'],
    cleanup: ['<code>az backup protection disable -g rg-mon --vault-name rsv-az104 --container-name <vm> --backup-management-type AzureIaasVM --delete-backup-data true --yes</code> rồi xoá VM restore.', 'Xoá VM nếu không dùng.'],
};

window.LABS[57] = {
    title: 'Site Recovery: replicate & test failover',
    intro: 'Mục tiêu: nhân bản VM sang region khác, diễn tập failover KHÔNG đụng production.',
    prereq: ['1 VM nhỏ. Region chính SEA, region phụ Japan East.'],
    tasks: [
        {
            t: 'Enable replication', time: '15 phút',
            do: [
                'Recovery Services vault → Site Recovery → Enable replication.',
                'Source region SEA → Target Japan East → chọn VM → replication settings → Enable.',
                'Azure tự tạo cache storage + VNet/map ở region đích.',
            ],
            expect: 'VM vào danh sách Replicated items, trạng thái "Consistency: Up to date" sau khi initial replication xong.',
            warn: 'Initial replication lâu (copy toàn bộ disk). RPO hiển thị phút.',
        },
        {
            t: 'Test failover', time: '20 phút',
            do: [
                'Replicated items → VM → Test failover → chọn VNet test.',
                'Chờ dựng VM bản sao trong VNet TEST → RDP/SSH vào kiểm tra dữ liệu.',
                'Cleanup test failover.',
            ],
            expect: 'Máy test chạy, dữ liệu khớp, production KHÔNG bị ảnh hưởng.',
            warn: 'Test failover dựng máy ở VNet riêng — đây là cách diễn tập DR an toàn.',
        },
        {
            t: 'Đọc flow failover/failback (KHÔNG chạy thật)', time: '10 phút',
            do: ['Docs: Failover (chọn recovery point) → Commit → rồi để failback: re-protect chiều ngược → replicate → failover về chính → stop replication ngược.'],
            expect: 'Viết được 4 bước failback theo thứ tự.',
        },
    ],
    checklist: ['Replication chạy, RPO phút.', 'Test failover không đụng prod.', 'Kể được thứ tự failback.'],
    cleanup: ['<code>Disable replication</code> cho VM (remove data nếu muốn) → xoá VM + vault. ASR tính tiền theo instance đang replicate — tắt sớm.'],
};

window.LABS[58] = {
    title: 'Quiz Monitor & Maintain + tổng dọn',
    intro: 'Quiz 5 câu rồi DỌN SẠCH mọi tài nguyên còn lại — bước quan trọng nhất trước khi nghĩ tới thi.',
    tasks: [
        { t: 'Quiz trên web', time: '10 phút', do: ['5 câu: Activity Log, suppress, Connection Monitor, file recovery, Backup vs ASR.'], expect: '≥4/5.' },
        {
            t: 'Quét tài nguyên toàn subscription', time: '10 phút',
            cmds: [{ label: 'Liệt kê mọi thứ đang tốn tiền', code: 'az resource list --query "[].{loai:type, nhom:resourceGroup, ten:name}" -o table' }],
            expect: 'Bảng liệt kê mọi resource còn sống.',
            warn: 'VM deallocate vẫn tốn disk; App Service plan vẫn tính; AGW/LB public IP vẫn tính. Phải DELETE mới hết tiền.',
        },
        {
            t: 'Xoá theo danh sách', time: '10 phút',
            do: ['Xoá từ RG (kéo theo resource con). Kiểm tra lại bằng lệnh trên.'],
            cmds: [{ label: 'Xoá hàng loạt RG test', code: 'for g in rg-mon rg-net rg-vm rg-st rg-app rg-aca rg-aci rg-deploy rg-cost rg-lock rg-pol rg-mix rg-rbac; do \\\n  [ "$(az group exists -n $g)" = "true" ] && az group delete -n $g --yes --no-wait && echo "xoa $g"\ndone' }],
            expect: 'Lệnh cuối trả danh sách rỗng.',
        },
        {
            t: 'Kiểm tra chi phí', time: '5 phút',
            do: ['Cost Management → xem chi phí hôm nay → đối chiếu các mục vừa xoá.'],
            expect: 'Không còn mục compute/storage/LB nào đang chạy.',
        },
    ],
    checklist: ['Quiz ≥4/5.', 'az resource list trả về trống (hoặc chỉ thứ chủ đích giữ).', 'Spending đã khoá ở mức an toàn.'],
    cleanup: ['Đặt budget alert ở mức thấp để được báo nếu có tài nguyên "ma" còn sót.'],
};

window.LABS[59] = {
    title: 'Luyện đề: Practice Assessment & chiến thuật',
    intro: 'Không dùng Azure. Mục tiêu: đạt ≥85% ổn định và rèn chiến thuật làm bài.',
    tasks: [
        {
            t: 'Practice Assessment lần 1', time: '45 phút',
            do: ['aka.ms/AZ104-PA → làm nghiêm túc như thi thật (hẹn giờ, không tra cứu).'],
            expect: 'Ghi điểm + đánh dấu từng câu sai theo CHỦ ĐỀ.',
        },
        {
            t: 'Học theo lỗ hổng', time: '30 phút',
            do: ['Mỗi câu sai → mở lại ĐÚNG NGÀY trong web này học lại. Không học lan man.'],
            expect: 'Sổ lỗi ghi: chủ đề → ngày → lý do sai.',
        },
        {
            t: 'Lần 2 & 3 cách nhau 1–2 ngày', time: '45 phút × 2',
            do: ['Làm lại — điểm dao động là bình thường vì câu khác nhau.'],
            expect: 'Mục tiêu ≥85% cả 3 lần liên tiếp.',
        },
        {
            t: 'Rèn chiến thuật', time: '20 phút',
            do: [
                'Tính 1.8 phút/câu → tập bấm đồng hồ.',
                'Tập chuỗi yes/no (không quay lại sửa được).',
                'Tập loại trừ đáp án: gạch đáp án sai rõ trước.',
                'Case study: đọc CÂU HỎI trước rồi mới tìm tab.',
            ],
            expect: 'Có quy trình làm bài cá nhân viết ra giấy.',
        },
    ],
    checklist: ['3 lần Practice Assessment ≥85%.', 'Sổ lỗi gọn theo chủ đề.', 'Thuộc bảng bẫy ngày 59 (section "Bẫy đáp án").'],
    cleanup: ['Không tạo tài nguyên Azure — không cần dọn.'],
};

window.LABS[60] = {
    title: 'Ngày thi & sau khi đậu',
    intro: 'Checklist vận hành ngày thi và các việc sau chứng chỉ.',
    tasks: [
        {
            t: 'Trước ngày thi', time: '—',
            do: [
                'Ngủ đủ, KHÔNG học kiến thức mới vào đêm trước.',
                'Đọc lại sổ lỗi + bảng bẫy.',
                'Kiểm tra giấy tờ tuỳ thân trùng tên đã đăng ký.',
                'Nếu thi online: chạy system test Pearson VUE trước, dọn bàn, tắt app nền.',
            ],
            expect: 'Sẵn sàng tinh thần, không hồi hộp vì đã ≥85% 3 lần.',
        },
        {
            t: 'Trong phòng thi', time: '100 phút',
            do: ['Làm câu dễ trước, mark câu bí, không bỏ trống, cẩn thận chuỗi yes/no.'],
            expect: 'Hết giờ mọi câu có đáp án.',
        },
        {
            t: 'Sau khi có kết quả', time: '—',
            do: [
                'Đậu → nhận badge Learn + Credly → gắn LinkedIn/CV.',
                'Trượt → đọc score report theo domain → lên lịch học lại mảng yếu → thi lại (24h cho lần 2, 14 ngày cho lần 3+).',
            ],
            expect: 'Có kế hoạch tiếp theo rõ ràng.',
        },
        {
            t: 'Đặt lịch renew', time: '5 phút',
            do: ['Thêm vào lịch cá nhân: nhắc trước ngày hết hạn 6 tháng để làm renewal assessment MIỄN PHÍ.'],
            expect: 'Không để chứng chỉ hết hạn ngoài ý.',
        },
    ],
    checklist: ['Đã đậu AZ-104 🎉.', 'Badge gắn lên profile.', 'Đã đặt nhắc renew.', 'Chọn bước tiếp theo: AZ-305 / AZ-500 / AZ-700.'],
    cleanup: ['Chúc mừng bạn đã đi hết 60 ngày! Giữ thói quen lab — đó mới là thứ ở lại.'],
};