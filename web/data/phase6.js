/* Giai đoạn 6 · Về đích (Ngày 59–60) */
window.DAYS = window.DAYS || [];
window.DAYS.push(
    {
        day: 59, phase: 6, type: 'lesson',
        title: 'Luyện đề & chiến lược phòng thi',
        summary: 'Practice Assessment ≥ 85% ổn định rồi hãy đặt lịch. Chiến thuật thời gian, case study, loại trừ đáp án.',
        goals: [
            'Đánh giá sẵn sàng bằng Practice Assessment chính thức',
            'Nắm format thi: case study, drag-drop, hot area, yes/no',
            'Có chiến thuật 100 phút và cách xử lý câu bí',
        ],
        sections: [
            {
                h: 'Đánh giá sẵn sàng', body: [
                    'Làm <a href="https://aka.ms/AZ104-PA" target="_blank">Practice Assessment</a> (miễn phí, chính chủ Microsoft) — làm ĐI LÀM LẠI nhiều lần, mỗi lần câu khác nhau. Mục tiêu: <strong>≥ 85% ổn định 3 lần liên tiếp</strong> (đề thật khó hơn một chút).',
                    'Sai câu nào → mở lại NGÀY tương ứng trong lộ trình này học lại đúng chỗ hổng, đừng học tràn lan. Ghi sổ lỗi: chủ đề + lý do sai.',
                    'Xem John Savill AZ-104 Study Cram (YouTube) 1–2 ngày trước thi để hệ thống hoá.',
                ]
            },
            {
                h: 'Format câu hỏi', table: {
                    head: ['Dạng', 'Chiến thuật'],
                    rows: [
                        ['Trắc nghiệm 1/nhiều đáp án', 'Đọc yêu cầu CUỐI trước, loại đáp án sai rõ ràng'],
                        ['Yes/No chuỗi phát biểu', 'Mỗi phát biểu độc lập — đúng ghi yes, KHÔNG suy luận chéo; không quay lại sửa được cả chuỗi'],
                        ['Drag & drop thứ tự', 'Nhớ quy trình chuẩn (failback 4 bước, swap flow...)'],
                        ['Hot area (chọn trên hình/bảng)', 'Đọc từng dòng cấu hình như đọc code — sku, tier, setting'],
                        ['Case study', 'Đọc CÂU HỎI trước → tìm mục liên quan trong tab; đừng đọc hết case ngay'],
                    ],
                }
            },
            {
                h: 'Chiến thuật 100 phút', body: [
                    '~55 câu / 100 phút ≈ 1.8 phút/câu. Câu dễ làm trước, câu bí <strong>mark rồi đi tiếp</strong> — quay lại cuối giờ (trừ chuỗi yes/no không quay lại được).',
                    'Không bỏ trống: không trừ điểm sai — hết giờ phải có đáp án mọi câu.',
                    'Microsoft Learn được mở TRONG lúc thi (giới hạn trong learn.microsoft.com) — nhưng đừng dựa vào search: tốn thời gian, chỉ tra khi thật bí một con số.',
                    'Thi online: kiểm tra mạng/phòng trước 30 phút, bàn trống, không đeo tai nghe. Đến sớm 15 phút làm thủ tục.',
                ]
            },
            {
                h: 'Bẫy đáp án quen thuộc (tổng hợp 60 ngày)', body: [
                    'Contributor gán quyền được? KHÔNG. · NotActions là deny? KHÔNG. · Budget tự tắt máy? KHÔNG.',
                    'Tag kế thừa? KHÔNG (lock mới có). · Archive đọc ngay? KHÔNG (rehydrate). · GRS đọc secondary luôn? KHÔNG (cần RA-).',
                    '99.99% = zone (không phải set). · Temp disk bền? KHÔNG. · Shutdown OS = ngừng tiền? KHÔNG (deallocate mới ngừng).',
                    'Service endpoint từ on-prem? KHÔNG (private endpoint mới được). · LB đọc URL? KHÔNG (AppGW). · Peering bắc cầu? KHÔNG.',
                ]
            },
        ],
        commands: [],
        examTips: [
            '≥ 85% Practice Assessment 3 lần liên tiếp → đặt lịch thi.',
            'Chuỗi yes/no không quay lại sửa — cân nhắc kỹ từng phát biểu.',
            'Case study: đọc câu hỏi trước, tìm tab liên quan.',
            'Câu bí: mark, đi tiếp, quay lại — đừng đốt 5 phút một câu.',
        ],
        lab: {
            title: 'Tổng duyệt', steps: [
                'Làm Practice Assessment lần 1 — ghi điểm + sổ lỗi.',
                'Học lại các ngày tương ứng lỗi sai.',
                'Lần 2 sau 1 ngày, lần 3 sau 2 ngày — theo dõi điểm.',
                'Xem Study Cram của John Savill (2–3 tiếng, tua phần đã chắc).',
                'Đạt chuẩn → đặt lịch thi (ngày 60 có checklist).',
            ]
        },
        links: [
            { label: 'Practice Assessment', url: 'https://aka.ms/AZ104-PA' },
            { label: 'Exam policies & FAQ', url: 'https://learn.microsoft.com/credentials/support/exam-duration-exam-experience' },
            { label: 'Exam sandbox', url: 'https://aka.ms/examdemo' },
        ],
    },
    {
        day: 60, phase: 6, type: 'lesson',
        title: 'Tổng kết hành trình & ngày thi 🎓',
        summary: 'Recap 5 domain, checklist trước/trong/sau ngày thi, và chuyện renew hằng năm. Bạn đã đi 60 ngày — về đích thôi!',
        goals: [
            'Hệ thống hoá toàn bộ kiến thức 5 domain trong 1 trang',
            'Chuẩn bị ngày thi không thiếu sót',
            'Biết việc cần làm SAU khi đậu: badge, renew, hướng tiếp theo',
        ],
        sections: [
            {
                h: 'Recap 5 domain — mỗi mảng 1 câu thần chú', table: {
                    head: ['Domain', 'Câu thần chú'],
                    rows: [
                        ['Identity & Governance', 'Danh tính vào cửa (Entra), quyền theo bộ ba (RBAC), luật tài nguyên (Policy), khoá chống tay nhanh (Lock), tiền có chuông (Budget)'],
                        ['Storage', 'Chọn redundancy theo thảm hoạ, tier theo độ nóng, chia quyền bằng SAS/Entra, cứu dữ liệu bằng soft delete/versioning'],
                        ['Compute', 'VM cần kiểm soát, App Service cần nhàn, container cần nhanh; SLA gắn với zone; scale out thêm máy'],
                        ['Networking', 'CIDR trừ 5, NSG số nhỏ thắng, UDR lái đường, Bastion khỏi public IP, private endpoint đóng cửa public'],
                        ['Monitor & Maintain', 'Metrics số — logs chữ; alert có chuông có người nghe; Backup chống mất — ASR chống chết region'],
                    ],
                }
            },
            {
                h: 'Checklist ngày thi', body: [
                    '<strong>Trước 1 ngày:</strong> ngủ đủ, xem lại sổ lỗi + bảng bẫy ngày 59, KHÔNG học nhồi mới. Chuẩn bị giấy tờ tuỳ thân trùng tên đăng ký.',
                    '<strong>Thi online:</strong> test hệ thống trước (Pearson VUE check-in), phòng kín bàn trống, mạng dây nếu được, tắt điện thoại/ứng dụng nền. <strong>Thi trung tâm:</strong> đến sớm 30 phút, mang 2 loại giấy tờ.',
                    '<strong>Trong thi:</strong> 1.8 phút/câu, mark câu bí, không bỏ trống, chuỗi yes/no cẩn thận từng phát biểu.',
                    '<strong>Sau thi:</strong> kết quả pass/fail ngay (điểm chi tiết in được tại chỗ / trong profile). Trượt: xem score report theo domain → học lại mảng yếu → thi lại sau 24h (lần 2) / 14 ngày (lần 3+).',
                ]
            },
            {
                h: 'Sau khi đậu 🎉', body: [
                    'Nhận badge trên Microsoft Learn profile + Credly — gắn LinkedIn, CV. Chứng chỉ có hiệu lực <strong>1 năm</strong>.',
                    '<strong>Renew miễn phí</strong>: mở từ 6 tháng trước hết hạn, làm assessment online tại nhà, ~25 câu không giám sát, trượt làm lại được. Đặt nhắc lịch ngay khi đậu!',
                    'Hướng tiếp theo: AZ-305 (Architect — cần AZ-104 làm prerequisite), AZ-500 (Security), AZ-700 (Network) — hoặc đào sâu thực chiến dự án thật.',
                    'Cảm ơn bạn đã đi cùng 60 ngày. Kiến thức còn lại không nằm ở chứng chỉ — nằm ở những gì bạn TỰ TAY làm trong các lab. Giữ thói quen đó. 🚀',
                ]
            },
        ],
        commands: [],
        examTips: [
            'Renew mở trước hết hạn 6 tháng — miễn phí, online, làm lại được.',
            'Trượt lần 1: chờ 24h thi lại; lần 3+: 14 ngày.',
            'Score report theo domain là bản đồ học lại nếu trượt.',
        ],
        lab: {
            title: 'Ngày cuối', steps: [
                'Đọc lại bảng recap — tự giảng lại mỗi mảng bằng lời của bạn trong 2 phút.',
                'Làm checklist ngày thi, chuẩn bị giấy tờ.',
                'THI. 🍀',
                'Đậu → đăng badge, đặt lịch nhắc renew, ăn mừng!',
            ]
        },
        links: [
            { label: 'Renew certification', url: 'https://learn.microsoft.com/credentials/certifications/renew-your-microsoft-certification' },
            { label: 'AZ-305 (bước tiếp theo)', url: 'https://learn.microsoft.com/credentials/certifications/azure-solutions-architect/' },
            { label: 'Microsoft Learn profile', url: 'https://learn.microsoft.com/users/me/' },
        ],
    }
);