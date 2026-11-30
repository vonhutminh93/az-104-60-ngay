# MASTER PLAN — AZ-104 trong 60 ngày (mỗi ngày 1 video)

> Dựa trên study guide chính thức cập nhật **17/04/2026**.
> Mỗi ngày: **học 60–90 phút** (Microsoft Learn + lab portal) → **viết kịch bản 4–6 cảnh**
> → **dựng video ngắn 45–70s** bằng skill `canvas-video` → đăng kèm ghi chú học.
>
> **Định dạng đã chốt (2026-11-29): VIDEO NGẮN 45–70s, CÓ LỒNG TIẾNG TTS.**
> Video dài (10–15 phút) tạm bỏ qua.
> Lý do: nhịp 60 ngày liên tục cần chi phí sản xuất thấp; video ngắn dễ xem hết,
> hợp Shorts/Reels/TikTok; kiến thức sâu để trong ghi chú học + lab.
>
> Quy ước tên folder: `dayNN_ten_ngan` (vd `day04_entra_users_groups`).
> Video mỗi ngày ~45–70s, 4–6 phân cảnh, phụ đề = lời thoại TTS.
> Ngày có 🔁 là ngày **ôn tập + quiz** (video dạng câu hỏi trắc nghiệm tương tác).

---

## Giai đoạn 0 · Khởi động (Ngày 1–3)

| Ngày | Chủ đề video | Mục tiêu học | Ý tưởng hình động |
|------|--------------|--------------|-------------------|
| **01** | AZ-104 là gì? Bản đồ 5 domain & lộ trình 60 ngày | Hiểu cấu trúc đề, trọng số, điểm đậu 700, cách renew | Donut chart 5 domain hiện dần + timeline 60 ngày |
| 02 | Cloud & Azure cơ bản: IaaS/PaaS/SaaS, region, AZ, subscription | Phân biệt mô hình dịch vụ, hiểu hạ tầng vật lý Azure | Kim tự tháp IaaS/PaaS/SaaS + bản đồ region/AZ |
| 03 | Bộ công cụ admin: Portal, Cloud Shell, CLI, PowerShell, Bicep | Chạy `az` đầu tiên, biết khi nào dùng công cụ nào | 4 ô công cụ + cùng 1 lệnh tạo RG bằng 4 cách |

## Giai đoạn 1 · Identity & Governance — 20–25% (Ngày 4–16)

| Ngày | Chủ đề video | Mục tiêu học | Ý tưởng hình động |
|------|--------------|--------------|-------------------|
| 04 | Microsoft Entra ID: tenant, user, guest (B2B) | Tạo user nội bộ + mời guest, hiểu tenant | Sơ đồ tenant với user/guest bay vào |
| 05 | Groups: Security vs Microsoft 365, assigned vs dynamic | Tạo group động theo rule, gán license theo group | Rule `department = IT` tự hút user vào group |
| 06 | License & SSPR (self-service password reset) | Bật SSPR, chọn phương thức xác thực, nhóm áp dụng | Flow người dùng tự reset mật khẩu 3 bước |
| 07 | 🔁 Ôn Entra + quiz 5 câu | Củng cố ngày 4–6 | 5 thẻ câu hỏi lật đáp án |
| 08 | Azure RBAC: role, scope, security principal | Hiểu bộ ba (ai + quyền gì + ở đâu), built-in roles | Tam giác RBAC + inheritance từ MG→sub→RG |
| 09 | RBAC nâng cao: custom role, deny assignment, đọc access | Viết custom role JSON, hiểu deny overrides allow | JSON role + bảng effective permissions |
| 10 | Management groups & subscriptions | Cây phân cấp MG, move subscription, kế thừa policy | Cây MG nhiều tầng, policy chảy xuống |
| 11 | Resource groups: vòng đời, move resources, vị trí metadata | RG ≠ region tài nguyên, move giữa RG/sub | Kéo resource giữa 2 RG, cảnh báo move |
| 12 | Azure Policy: definition, initiative, effect, remediation | Deny/audit/append/deployIfNotExists, gán policy | Pipeline request → policy chặn/cho qua |
| 13 | Resource locks & tags | CanNotDelete vs ReadOnly, tag kế thừa, tag bằng policy | Ổ khóa chặn nút Delete + thẻ tag dán lên resource |
| 14 | Cost management: budget, alert, Azure Advisor | Tạo budget + alert 80%, đọc khuyến nghị Advisor | Đồng hồ chi phí vượt ngưỡng → chuông alert |
| 15 | 🔁 Ôn Governance + quiz 5 câu | Củng cố ngày 8–14 | 5 thẻ câu hỏi lật đáp án |
| 16 | Lab tổng hợp Identity & Governance | Entra + RBAC + Policy + lock trong 1 kịch bản công ty | Sơ đồ công ty fictitious với đủ mảnh ghép |

## Giai đoạn 2 · Storage — 15–20% (Ngày 17–27)

| Ngày | Chủ đề video | Mục tiêu học | Ý tưởng hình động |
|------|--------------|--------------|-------------------|
| 17 | Storage account: loại, performance, redundancy LRS/ZRS/GRS/GZRS | Chọn đúng loại + redundancy theo tình huống | 3 bản copy nhân ra zone/region khác nhau |
| 18 | Bảo vệ storage: firewall, VNet, access keys | Khoá public, chọn network, xoay key | Tường lửa chặn/cho gói tin vào storage |
| 19 | SAS tokens & stored access policy | SAS account/service/user delegation, hết hạn, thu hồi | Chìa khóa có đồng hồ đếm ngược bị thu hồi |
| 20 | Azure Files: share, identity-based access, AD/Entra DS | Tạo share, mount, phân quyền NTFS-like | Ổ đĩa mạng mount vào máy + bảng quyền |
| 21 | Blob storage: container, access level, upload | Private/container/blob, blob types (block/append/page) | 3 loại blob với use-case bay vào |
| 22 | Storage tiers & lifecycle management | Hot/cool/cold/archive, rule tự chuyển tier | Thang nhiệt độ + rule tự đẩy blob xuống tier lạnh |
| 23 | Bảo vệ dữ liệu: soft delete, versioning, snapshot | Khôi phục blob xoá nhầm, phân biệt 3 cơ chế | Timeline version + thùng rác soft delete |
| 24 | Object replication & encryption | Replication giữa account, CMK vs MMK | Mũi tên copy blob跨区域 + ổ khóa mã hóa |
| 25 | Công cụ: Storage Explorer & AzCopy | Copy hàng loạt bằng AzCopy, sync | Terminal AzCopy chạy + thanh progress |
| 26 | 🔁 Ôn Storage + quiz 5 câu | Củng cố ngày 17–25 | 5 thẻ câu hỏi lật đáp án |
| 27 | Lab tổng hợp Storage | Kịch bản: công ty cần share file + backup blob + SAS cho đối tác | Sơ đồ giải pháp end-to-end |

## Giai đoạn 3 · Compute — 20–25% (Ngày 28–41)

| Ngày | Chủ đề video | Mục tiêu học | Ý tưởng hình động |
|------|--------------|--------------|-------------------|
| 28 | ARM templates & Bicep: đọc hiểu cấu trúc | Parameters/variables/resources/outputs, so JSON vs Bicep | 2 panel JSON ↔ Bicep cùng nội dung |
| 29 | Deploy & export: CLI deploy, template spec, convert | `az deployment group create`, export → Bicep | Pipeline file → ARM → resource hiện ra |
| 30 | Virtual machines: tạo VM, size, disk | Chọn size, OS disk vs data disk, managed disk types | Máy VM với các ổ đĩa gắn vào |
| 31 | VM availability: zones, sets, update/fault domain | SLA 99.99 với AZ, phân biệt set vs zone | 2 VM nằm 2 zone vs 2 fault domain |
| 32 | VM scale sets & autoscale | Scale theo CPU rule, uniform vs flexible | Biểu đồ CPU tăng → số VM nhân lên |
| 33 | VM vận hành: move, resize, encryption at host, run command | Đổi size, move RG/region, mã hóa | VM nhấc lên chuyển vùng + ổ khóa |
| 34 | 🔁 Ôn VM + quiz 5 câu | Củng cố ngày 28–33 | 5 thẻ câu hỏi lật đáp án |
| 35 | Azure Container Registry & Container Instances | Build/push image ACR, chạy ACI 1 lệnh | Image đẩy lên registry → container bật chạy |
| 36 | Azure Container Apps: environment, revision, scale | KEDA scale theo HTTP/queue, revision traffic split | Container nhận request → tự nhân bản |
| 37 | App Service: plan, tier, scale up/out | Plan quyết định giá & tính năng, autoscale | Tầng plan Free→Premium mở khóa tính năng |
| 38 | App Service: deployment slots & swap | Staging slot, swap không downtime | 2 slot đổi chỗ, traffic chuyển mượt |
| 39 | App Service: TLS, custom domain, backup, networking | Bind cert, map DNS, backup tự động | Domain trỏ vào app + ổ khóa TLS |
| 40 | 🔁 Ôn Containers & App Service + quiz 5 câu | Củng cố ngày 35–39 | 5 thẻ câu hỏi lật đáp án |
| 41 | Lab tổng hợp Compute: chọn VM vs ACI vs App Service | Cây quyết định "khi nào dùng gì" | Flowchart lựa chọn compute theo nhu cầu |

## Giai đoạn 4 · Networking — 15–20% (Ngày 42–52)

| Ngày | Chủ đề video | Mục tiêu học | Ý tưởng hình động |
|------|--------------|--------------|-------------------|
| 42 | VNet & subnet: address space, CIDR, subnetting | Chia 10.0.0.0/16 thành các /24, 5 IP reserved | Khối địa chỉ cắt dần thành subnet |
| 43 | Public IP & VNet peering | SKU Basic/Standard, peering 2 VNet, gateway transit | 2 VNet nối cầu peering, gói tin đi qua |
| 44 | NSG & ASG: rule, priority, effective rules | Inbound/outbound, priority số nhỏ thắng, default rules | Gói tin qua cổng bảo vệ đọc từng rule |
| 45 | NSG nâng cao & troubleshoot: augmented rules, IP flow verify | ASG gom nhóm, Network Watcher verify | Bảng effective rules + dấu ✓/✗ |
| 46 | UDR & routing: route table, next hop, forced tunneling | 0.0.0.0/0 → NVA, system vs user routes | Bảng định tuyến lái gói tin qua firewall |
| 47 | Azure Bastion & service endpoints | RDP/SSH qua browser không cần public IP | Đường hầm Bastion xuyên qua portal |
| 48 | Private endpoints & Private Link | PaaS vào VNet qua IP private, so với service endpoint | 2 đường: endpoint public vs private |
| 49 | Azure DNS: public zone, record, private zone + link | A/CNAME/TXT, auto-registration private DNS | Bản ghi DNS phân giải tên → IP |
| 50 | Load Balancer: public/internal, probe, rule, session | L4 balancing, health probe loại backend chết | LB chia request 2 VM, 1 VM chết bị loại |
| 51 | Application Gateway & troubleshoot LB | L7 URL routing, WAF, so LB vs AppGW | Request /images → pool A, /api → pool B |
| 52 | 🔁 Ôn Networking + quiz 5 câu + lab mini | Củng cố ngày 42–51 | Sơ đồ mạng tổng hợp + quiz |

## Giai đoạn 5 · Monitor & Maintain — 10–15% (Ngày 53–58)

| Ngày | Chủ đề video | Mục tiêu học | Ý tưởng hình động |
|------|--------------|--------------|-------------------|
| 53 | Azure Monitor: metrics vs logs, Log Analytics, KQL | Viết KQL đầu tiên, data collection rule | Chart metric + bảng log với query chạy |
| 54 | Alerts: rule, action group, processing rule | Alert CPU > 80% → email/SMS, suppression | Metric vượt ngưỡng → chuông → email bay |
| 55 | VM Insights & Network Watcher | Agent AMA, connection monitor, NSG flow logs | Bản đồ topology mạng tự vẽ |
| 56 | Azure Backup: vault, policy, restore VM/file | Recovery Services vault, backup ngay + restore | Snapshot VM chảy vào vault rồi khôi phục |
| 57 | Azure Site Recovery: replicate, failover, failback | DR sang region khác, test failover không gián đoạn | Region A cháy → VM bật dậy ở region B |
| 58 | 🔁 Ôn Monitor & Backup + quiz 5 câu | Củng cố ngày 53–57 | 5 thẻ câu hỏi lật đáp án |

## Giai đoạn 6 · Về đích (Ngày 59–60)

| Ngày | Chủ đề video | Mục tiêu học | Ý tưởng hình động |
|------|--------------|--------------|-------------------|
| 59 | Luyện đề & chiến lược phòng thi | Practice Assessment ≥ 85%, quản lý thời gian, case study, elimination | Đồng hồ đếm giờ + chiến thuật làm bài |
| 60 | Tổng kết hành trình 60 ngày & đăng ký thi | Recap 5 domain, checklist trước ngày thi, renew hàng năm | Timeline 60 ngày cuộn lại + huy hiệu chứng chỉ |

---

## Nhịp học mỗi ngày (gợi ý)

1. **Sáng (30–45')**: đọc Microsoft Learn module tương ứng + ghi chú 5 ý chính.
2. **Trưa (20–30')**: lab thật trên Azure portal (free tier / $200 credit).
3. **Tối (45–60')**: viết kịch bản 4–6 cảnh → dựng video bằng skill → đăng.

## Nguyên tắc content

- Mỗi video **1 khái niệm duy nhất**, mở đầu bằng câu hỏi/tình huống thực tế.
- Kết video luôn có **1 câu chốt kiểu exam tip** (thứ hay bị hỏi trong đề).
- Ngày 🔁 quiz: lấy câu hỏi từ Practice Assessment, không leak đề thật.
- Hashtag gợi ý: `#AZ104 #Azure #CloudAdmin #LearnInPublic #60DaysOfAzure`.

## Tài nguyên chính

- Study guide: <https://learn.microsoft.com/credentials/certifications/resources/study-guides/az-104>
- Learning path AZ-104: <https://learn.microsoft.com/training/paths/az-104-administrator-prerequisites/>
- Practice Assessment: <https://aka.ms/AZ104-PA>
- Microsoft Learn repo lab (chính chủ): <https://github.com/MicrosoftLearning/AZ-104-MicrosoftAzureAdministrator>
- Exam sandbox: <https://aka.ms/examdemo>
- John Savill's AZ-104 study cram (YouTube) — xem trước mỗi giai đoạn.