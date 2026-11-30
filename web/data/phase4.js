/* Giai đoạn 4 · Networking — 15–20% (Ngày 42–52) */
window.DAYS = window.DAYS || [];
window.DAYS.push(
    {
        day: 42, phase: 4, type: 'lesson',
        title: 'VNet & subnet: address space, CIDR & subnetting',
        summary: 'Mạng riêng của bạn trong Azure. Chia dải IP bằng CIDR, hiểu 5 IP reserved mỗi subnet và giới hạn thiết kế.',
        goals: [
            'Đọc ký hiệu CIDR /16 /24 và tính số IP',
            'Chia VNet thành subnet hợp lý, nhớ 5 IP reserved',
            'Nắm giới hạn: subnet nhỏ nhất /29, lớn nhất /2 (thực tế /8)',
        ],
        sections: [
            {
                h: 'VNet là gì?', body: [
                    '<strong>Virtual Network</strong> = mạng riêng logic trong MỘT region, tài nguyên (VM, App Service integration...) đặt vào subnet của VNet để nói chuyện private với nhau. Mặc định các VNet KHÔNG thông nhau (peering ngày 43).',
                    'Address space: dải private RFC1918 — 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 (và dải khác trừ cấm). Một VNet có thể nhiều dải.',
                ]
            },
            {
                h: 'CIDR nhanh gọn', table: {
                    head: ['Prefix', 'Số IP lý thuyết', 'Số IP dùng được (−5)', 'Ví dụ'],
                    rows: [
                        ['/16', '65.536', '—', 'Cả VNet 10.0.0.0/16'],
                        ['/24', '256', '251', 'Subnet 10.0.1.0/24'],
                        ['/26', '64', '59', 'Subnet nhỏ 10.0.1.0/26'],
                        ['/29', '8', '3', 'Nhỏ nhất cho phép — GatewaySubnet tối thiểu /29 (khuyên /27)'],
                    ],
                }, body: [
                    '<strong>5 IP reserved mỗi subnet</strong>: .0 (network), .1 (gateway), .2 + .3 (Azure DNS), .255 (broadcast). Subnet /29 chỉ còn 3 IP dùng được!',
                    'Prefix càng LỚN dải càng NHỎ: /24 nhỏ hơn /16. Chia subnet không chồng lấn: 10.0.1.0/24, 10.0.2.0/24...',
                ]
            },
            {
                h: 'Subnet đặc biệt & thiết kế', body: [
                    'Tên bắt buộc cho dịch vụ: <code>GatewaySubnet</code> (VPN/ER gateway), <code>AzureFirewallSubnet</code> (/26), <code>AzureBastionSubnet</code> (/26 trở lên — ngày 47).',
                    'Chia subnet theo tầng (web/app/db) hoặc theo chức năng; NSG gắn ở subnet (ngày 44). Subnet không đổi được CIDR khi có tài nguyên — quy hoạch trước!',
                    'VNet peering yêu cầu address space KHÔNG chồng lấn — thiết kế dải ngay từ đầu cho tương lai.',
                ]
            },
        ],
        commands: [
            { label: 'Tạo VNet + subnet', code: 'az network vnet create -g rg-demo --name vnet-app \\\n  --address-prefix 10.0.0.0/16 --subnet-name subnet-web --subnet-prefix 10.0.1.0/24' },
            { label: 'Thêm subnet', code: 'az network vnet subnet create -g rg-demo --vnet-name vnet-app \\\n  --name subnet-db --address-prefix 10.0.2.0/24' },
            { label: 'Xem subnet', code: 'az network vnet subnet list -g rg-demo --vnet-name vnet-app -o table' },
        ],
        examTips: [
            'Subnet /29 → 8 − 5 = 3 IP dùng được — câu tính toán quen.',
            '.1 luôn là default gateway của Azure trong subnet.',
            'GatewaySubnet / AzureFirewallSubnet / AzureBastionSubnet — tên bắt buộc đúng chính tả.',
            'Peering không chấp nhận dải chồng lấn.',
            'VNet nằm trong 1 region — muốn đa region phải peering.',
        ],
        lab: {
            title: 'Quy hoạch mạng', steps: [
                'Vẽ tay: VNet 10.0.0.0/16 chia 4 subnet /24 (web, app, db, bastion).',
                'Tạo bằng CLI, thêm AzureBastionSubnet /26.',
                'Thử tạo subnet chồng lấn → lỗi.',
                'Tính: subnet /27 còn bao nhiêu IP? (32−5=27)',
            ]
        },
        links: [
            { label: 'VNet overview', url: 'https://learn.microsoft.com/azure/virtual-network/virtual-networks-overview' },
            { label: 'Manage VNets', url: 'https://learn.microsoft.com/azure/virtual-network/manage-virtual-network' },
        ],
    },
    {
        day: 43, phase: 4, type: 'lesson',
        title: 'Public IP & VNet peering',
        summary: 'Đưa tài nguyên ra internet bằng public IP đúng SKU; nối 2 VNet bằng peering đi backbone Microsoft.',
        goals: [
            'Phân biệt Basic/Standard SKU, dynamic/static, zone-redundant',
            'Tạo peering 2 chiều và hiểu không bắc cầu (non-transitive)',
            'Hiểu gateway transit & use remote gateway',
        ],
        sections: [
            {
                h: 'Public IP', table: {
                    head: ['', 'Basic (legacy, retire 2025)', 'Standard'],
                    rows: [
                        ['Allocation', 'Dynamic hoặc Static', 'Chỉ Static'],
                        ['Bảo mật', 'Mở mặc định (NSG tuỳ chọn)', 'ĐÓNG mặc định — bắt buộc NSG'],
                        ['Zone', 'Không', 'Zone-redundant hoặc zonal'],
                        ['Gắn được vào', 'NIC, LB basic...', 'NIC, Standard LB, AppGW...'],
                    ],
                }, body: [
                    'Dynamic: IP cấp khi resource START, có thể đổi sau deallocate. Static: giữ nguyên suốt vòng đời. Standard SKU + static là chuẩn production.',
                    'VM không nhất thiết cần public IP — quản trị qua Bastion (ngày 47), ra internet qua NAT/LB.',
                ]
            },
            {
                h: 'VNet peering', body: [
                    'Nối 2 VNet (cùng region = VNet peering; khác region = <strong>global peering</strong>) — traffic đi <strong>backbone Microsoft</strong>, không qua internet, độ trễ như cùng mạng.',
                    'Phải tạo <strong>2 chiều</strong> (mỗi bên 1 link) mới thông. Dải IP không được chồng lấn. Peering <strong>không bắc cầu</strong>: A↔B, B↔C KHÔNG có nghĩa A↔C — muốn thông phải peering thẳng A↔C hoặc qua NVA.',
                ]
            },
            {
                h: 'Gateway transit', body: [
                    'VNet hub có VPN gateway về on-prem. Spoke muốn dùng chung gateway: hub bật <strong>Allow gateway transit</strong>, spoke bật <strong>Use remote gateway</strong> → spoke về on-prem qua gateway hub, khỏi dựng gateway riêng (tốn tiền).',
                    'Spoke đã có gateway riêng thì không dùng remote được. Mô hình hub-spoke là kiến trúc mạng doanh nghiệp chuẩn.',
                ]
            },
        ],
        commands: [
            { label: 'Public IP Standard static', code: 'az network public-ip create -g rg-demo --name pip-web \\\n  --sku Standard --allocation-method Static --zone 1 2 3' },
            { label: 'Peering 2 chiều', code: 'az network vnet peering create -g rg-demo --name a-to-b \\\n  --vnet-name vnet-a --remote-vnet <id-vnet-b> --allow-vnet-access\naz network vnet peering create -g rg-demo --name b-to-a \\\n  --vnet-name vnet-b --remote-vnet <id-vnet-a> --allow-vnet-access' },
            { label: 'Gateway transit (hub) + use remote (spoke)', code: 'az network vnet peering update -g rg-demo --name hub-to-spoke \\\n  --vnet-name vnet-hub --set allowGatewayTransit=true\naz network vnet peering update -g rg-demo --name spoke-to-hub \\\n  --vnet-name vnet-spoke --set useRemoteGateways=true' },
        ],
        examTips: [
            'Peering phải 2 chiều; không transitive — A-B-C không tự thông A-C.',
            'Standard public IP đóng mặc định — thiếu NSG là không vào được.',
            'Spoke dùng gateway hub: Allow gateway transit (hub) + Use remote gateways (spoke).',
            'Global peering = khác region, vẫn backbone Microsoft.',
            'Dải chồng lấn → không peer được, phải re-address.',
        ],
        lab: {
            title: 'Nối 2 mạng', steps: [
                'Tạo vnet-a 10.1.0.0/16 + VM-a; vnet-b 10.2.0.0/16 + VM-b.',
                'Ping private IP giữa 2 VM → fail (chưa peer).',
                'Tạo peering 2 chiều → ping thông.',
                'Tạo vnet-c, peer B↔C, thử A ping C → fail (non-transitive) — tự giải thích.',
            ]
        },
        links: [
            { label: 'VNet peering', url: 'https://learn.microsoft.com/azure/virtual-network/virtual-network-peering-overview' },
            { label: 'Public IP', url: 'https://learn.microsoft.com/azure/virtual-network/ip-services/public-ip-addresses' },
            { label: 'Hub-spoke', url: 'https://learn.microsoft.com/azure/architecture/reference-architectures/hybrid-networking/hub-spoke' },
        ],
    },
    {
        day: 44, phase: 4, type: 'lesson',
        title: 'NSG & ASG: rule, priority & default rules',
        summary: 'Tường lửa lớp 4 của Azure: lọc gói tin theo 5-tuple, priority số nhỏ thắng, gắn ở subnet hoặc NIC.',
        goals: [
            'Viết rule inbound/outbound với đủ 5 thành phần',
            'Hiểu thứ tự đánh giá priority và default rules',
            'Dùng ASG gom VM theo vai trò thay vì liệt kê IP',
        ],
        sections: [
            {
                h: 'NSG là gì?', body: [
                    '<strong>Network Security Group</strong> = danh sách rule allow/deny lọc traffic L4 (IP + port + protocol). Gắn vào <strong>subnet</strong> (áp mọi NIC trong subnet) hoặc <strong>NIC</strong> (áp riêng máy) — gắn cả hai thì CẢ HAI phải cho qua.',
                    'Stateful: trả lời của kết nối đã cho phép tự động được về, không cần rule ngược.',
                ]
            },
            {
                h: 'Cấu trúc rule', table: {
                    head: ['Thành phần', 'Giá trị'],
                    rows: [
                        ['Priority', '100–4096 — SỐ NHỎ ƯU TIÊN CAO, gặp rule khớp đầu tiên là dừng'],
                        ['Source / Destination', 'IP, CIDR, service tag (Internet, VirtualNetwork, AzureLoadBalancer), ASG'],
                        ['Protocol', 'TCP / UDP / ICMP / Any'],
                        ['Port range', '80, 443, 1024-2048, *'],
                        ['Action', 'Allow / Deny'],
                    ],
                }, body: [
                    '<strong>Default rules</strong> (không xoá được, priority 65000+): cho phép trong VirtualNetwork, cho phép AzureLoadBalancer, DENY mọi inbound khác; outbound cho phép VirtualNetwork + Internet, deny còn lại.',
                    'Muốn chặn internet vào SSH: tạo Deny priority nhỏ hơn rule Allow của bạn. Muốn mở web: Allow TCP 80 từ Internet priority 100.',
                ]
            },
            {
                h: 'ASG — nhóm theo vai trò', body: [
                    '<strong>Application Security Group</strong>: gom NIC các VM theo vai trò (web-asg, db-asg). Rule viết "từ web-asg đến db-asg port 1433" — thêm VM vào ASG là tự hưởng rule, không sửa NSG.',
                    'ASG thay thế việc liệt kê IP thủ công — mạng lớn bắt buộc dùng cho dễ quản. Cùng VNet mới dùng chung ASG được.',
                ]
            },
        ],
        commands: [
            { label: 'Tạo NSG + rule mở web', code: 'az network nsg create -g rg-demo --name nsg-web\naz network nsg rule create -g rg-demo --nsg-name nsg-web \\\n  --name allow-http --priority 100 --direction Inbound \\\n  --protocol Tcp --destination-port-ranges 80 --access Allow --source-address-prefixes Internet' },
            { label: 'Gắn NSG vào subnet', code: 'az network vnet subnet update -g rg-demo --vnet-name vnet-app \\\n  --name subnet-web --network-security-group nsg-web' },
            { label: 'Tạo ASG & rule theo ASG', code: 'az network asg create -g rg-demo --name web-asg\naz network nsg rule create -g rg-demo --nsg-name nsg-app \\\n  --name web-to-db --priority 200 --source-asgs web-asg \\\n  --destination-asgs db-asg --destination-port-ranges 1433 --access Allow' },
        ],
        examTips: [
            'Priority SỐ NHỎ thắng — 100 xử lý trước 200; khớp là dừng.',
            'NSG subnet + NIC: cả hai phải Allow (deny ở một nơi là chết).',
            'Default deny inbound priority 65000 — không xoá được, chỉ đè bằng priority nhỏ hơn.',
            'ASG gom theo vai trò — rule không cần sửa khi thêm VM.',
            'NSG stateful — không cần rule cho traffic trả về.',
        ],
        lab: {
            title: 'Cổng bảo vệ', steps: [
                'Tạo nsg-web gắn subnet, VM chạy nginx.',
                'Chưa có rule 80 → web không vào được (default deny).',
                'Thêm Allow 80 priority 100 → vào được.',
                'Thêm Deny 80 priority 90 → bị chặn lại (số nhỏ thắng).',
                'Tạo ASG web-asg, gán NIC VM, viết rule theo ASG.',
            ]
        },
        links: [
            { label: 'NSG overview', url: 'https://learn.microsoft.com/azure/virtual-network/network-security-groups-overview' },
            { label: 'ASG', url: 'https://learn.microsoft.com/azure/virtual-network/application-security-groups' },
            { label: 'Service tags', url: 'https://learn.microsoft.com/azure/virtual-network/service-tags-overview' },
        ],
    },
    {
        day: 45, phase: 4, type: 'lesson',
        title: 'NSG nâng cao & troubleshoot: effective rules, IP flow verify',
        summary: 'Khi mạng không thông: đọc effective rules hợp nhất subnet+NIC, dùng IP flow verify và NSG diagnostics tìm thủ phạm.',
        goals: [
            'Đọc effective security rules (hợp nhất nhiều NSG)',
            'Dùng IP flow verify trả lời "gói này bị chặn ở đâu"',
            'Augmented rules: nhiều IP/port trong 1 rule',
        ],
        sections: [
            {
                h: 'Effective rules — sự thật cuối cùng', body: [
                    'NIC chịu rule từ: NSG gắn NIC + NSG gắn subnet + default. Portal: NIC → Effective security rules hiển thị bảng HỢP NHẤT theo priority — đây là thứ thực sự quyết định.',
                    'Đọc bảng: tìm rule đầu tiên (priority nhỏ nhất) khớp source/dest/port/protocol → action của nó là kết quả. Hai NSG đều có rule khớp thì priority nhỏ hơn toàn cục thắng trong từng chiều đánh giá (subnet và NIC đánh giá riêng — cả hai phải allow).',
                ]
            },
            {
                h: 'IP flow verify & Next hop', body: [
                    '<strong>IP flow verify</strong> (Network Watcher): nhập VM + hướng + IP/port → trả lời Allow/Deny + TÊN RULE chặn. Công cụ số 1 debug NSG.',
                    '<strong>Next hop</strong>: cho biết gói từ VM tới đích đi đường nào (VNet, Internet, VirtualAppliance, None) — debug routing (ngày 46).',
                    '<strong>NSG flow logs</strong>: ghi mọi kết nối qua NSG vào storage, phân tích bằng Traffic Analytics — audit "ai đã nối vào port nào".',
                ]
            },
            {
                h: 'Augmented rules', body: [
                    'Một rule chứa NHIỀU IP/CIDR, nhiều port range, nhiều service tag — thay vì viết 10 rule. Giới hạn theo subscription (vd 600 IP/rule). Kết hợp ASG + augmented = NSG gọn gàng.',
                ]
            },
        ],
        commands: [
            { label: 'IP flow verify', code: 'az network watcher test-ip-flow --resource-group rg-demo \\\n  --vm vm-web --direction Inbound --protocol TCP \\\n  --local 10.0.1.4:80 --remote 203.0.113.10:52100' },
            { label: 'Next hop', code: 'az network watcher show-next-hop -g rg-demo --vm vm-web \\\n  --source-ip 10.0.1.4 --dest-ip 10.2.1.4' },
            { label: 'Xem effective NSG', code: 'az network nic list-effective-nsg -g rg-demo --name vm-web-nic -o json' },
        ],
        examTips: [
            'Hỏi "vì sao không SSH được" → nghĩ ngay: NSG (IP flow verify), route (next hop), service chết.',
            'Effective rules = hợp nhất NIC-NSG + subnet-NSG + default.',
            'IP flow verify chỉ ra TÊN rule chặn — đáp án troubleshoot chuẩn.',
            'Flow logs để audit lịch sử; IP flow verify để test hiện tại.',
        ],
        lab: {
            title: 'Phá mạng rồi sửa', steps: [
                'Nhờ bạn thêm Deny 22 priority 150 vào NSG subnet (hoặc tự thêm rồi quên).',
                'SSH fail → chạy IP flow verify → thấy tên rule chặn.',
                'Đọc effective rules của NIC, tìm rule đó.',
                'Sửa priority/xoá rule → verify lại Allow.',
                'Bật NSG flow logs, xem log kết nối trong storage.',
            ]
        },
        links: [
            { label: 'Diagnose NSG', url: 'https://learn.microsoft.com/azure/virtual-network/diagnose-network-traffic-filter-problem' },
            { label: 'IP flow verify', url: 'https://learn.microsoft.com/azure/network-watcher/network-watcher-ip-flow-verify-overview' },
            { label: 'Flow logs', url: 'https://learn.microsoft.com/azure/network-watcher/nsg-flow-logs-overview' },
        ],
    },
    {
        day: 46, phase: 4, type: 'lesson',
        title: 'UDR & routing: route table, next hop, forced tunneling',
        summary: 'Azure tự định tuyến trong VNet; muốn lái traffic qua firewall/NVA thì viết user-defined route.',
        goals: [
            'Hiểu system routes mặc định và thứ tự ưu tiên route',
            'Viết UDR 0.0.0.0/0 → NVA (forced tunneling)',
            'Phân biệt các next hop type',
        ],
        sections: [
            {
                h: 'System routes — Azure lo sẵn', body: [
                    'Mỗi subnet có route mặc định: trong VNet → VNet local; peering → VNet peering; 0.0.0.0/0 → Internet; dải reserved → None. Không cần cấu hình gì để VM cùng VNet thông nhau.',
                    'Thứ tự chọn route: <strong>longest prefix match</strong> trước (dải cụ thể hơn thắng); cùng prefix thì: <strong>UDR > BGP route > system route</strong>.',
                ]
            },
            {
                h: 'UDR — lái traffic theo ý bạn', table: {
                    head: ['Next hop type', 'Ý nghĩa'],
                    rows: [
                        ['Virtual appliance', 'IP của NVA/firewall (Azure Firewall, appliance hãng khác)'],
                        ['Virtual network gateway', 'Qua VPN gateway'],
                        ['Internet', 'Ra thẳng internet'],
                        ['Virtual network', 'Trong VNet (đè peering mặc định)'],
                        ['None', 'Vứt gói (blackhole)'],
                    ],
                }, body: [
                    'Tình huống kinh điển: mọi traffic ra internet của subnet phải qua firewall kiểm duyệt → UDR <code>0.0.0.0/0 → Virtual appliance 10.0.0.4</code> gắn vào subnet. Đó là <strong>forced tunneling</strong>.',
                    'NVA phải bật <strong>IP forwarding</strong> trên NIC (nếu không nó vứt gói không phải gửi cho nó). Azure Firewall không cần chỉnh tay.',
                ]
            },
            {
                h: 'BGP & route propagation', body: [
                    'VPN/ExpressRoute gateway học route on-prem bằng BGP và truyền vào subnet. UDR có thể tắt <strong>route propagation</strong> trên subnet để chỉ dùng route tĩnh — kiểm soát chặt.',
                    'Route cụ thể hơn luôn thắng: UDR 0.0.0.0/0 không đè được system route 10.0.0.0/16 (prefix dài hơn) — traffic nội bộ vẫn đi thẳng.',
                ]
            },
        ],
        commands: [
            { label: 'Tạo route table + UDR forced tunneling', code: 'az network route-table create -g rg-demo --name rt-forced\naz network route-table route create -g rg-demo --route-table-name rt-forced \\\n  --name to-firewall --address-prefix 0.0.0.0/0 \\\n  --next-hop-type VirtualAppliance --next-hop-ip-address 10.0.0.4' },
            { label: 'Gắn vào subnet', code: 'az network vnet subnet update -g rg-demo --vnet-name vnet-app \\\n  --name subnet-web --route-table rt-forced' },
            { label: 'Bật IP forwarding cho NVA NIC', code: 'az network nic update -g rg-demo --name nic-nva --ip-forwarding true' },
            { label: 'Xem effective routes', code: 'az network nic show-effective-route-table -g rg-demo --name vm-web-nic -o table' },
        ],
        examTips: [
            'Longest prefix match trước, rồi UDR > BGP > system.',
            'Forced tunneling = UDR 0.0.0.0/0 → NVA/firewall.',
            'NVA cần IP forwarding trên NIC — thiếu là丢 gói.',
            'Effective routes (NIC) là chỗ xem sự thật routing.',
            'UDR 0/0 không ảnh hưởng traffic nội VNet (system route prefix dài hơn).',
        ],
        lab: {
            title: 'Lái traffic qua firewall', steps: [
                'Dựng Azure Firewall (hoặc VM NVA đơn giản bật forwarding).',
                'Tạo UDR 0/0 → firewall, gắn subnet-web.',
                'Từ VM web: tracert ra internet → thấy hop qua firewall.',
                'Xem effective routes của NIC — UDR hiện đè system 0/0.',
                'Gỡ route table → đường về thẳng.',
            ]
        },
        links: [
            { label: 'Routing overview', url: 'https://learn.microsoft.com/azure/virtual-network/virtual-networks-udr-overview' },
            { label: 'Forced tunneling', url: 'https://learn.microsoft.com/azure/virtual-network/virtual-network-forced-tunneling-overview' },
        ],
    },
    {
        day: 47, phase: 4, type: 'lesson',
        title: 'Azure Bastion & service endpoints',
        summary: 'RDP/SSH thẳng trong browser không cần public IP; service endpoint đưa traffic PaaS đi backbone Azure.',
        goals: [
            'Deploy Bastion vào AzureBastionSubnet, kết nối VM không public IP',
            'Hiểu service endpoint: traffic tới PaaS đi đường Azure, khoá PaaS theo subnet',
            'Phân biệt service endpoint vs private endpoint (ngày 48)',
        ],
        sections: [
            {
                h: 'Azure Bastion', body: [
                    'Vấn đề: VM cần quản trị RDP/SSH nhưng public IP + port 3389/22 mở ra internet = rủi ro dò quét. Jumpbox VM thì tốn công vá.',
                    '<strong>Bastion</strong> = dịch vụ PaaS managed: deploy vào <code>AzureBastionSubnet</code> (/26+, có public IP Standard riêng của dịch vụ), bạn mở portal → Connect → Bastion → RDP/SSH <strong>trong browser qua TLS 443</strong>. VM mục tiêu KHÔNG cần public IP.',
                    'SKU: Basic/Standard (native client, shareable link)/Premium (session recording, private-only). Tính tiền theo giờ deploy — Bastion chạy là tính, xoá khi không dùng dài hạn.',
                    'Bastion với tới VM trong VNet peered (SKU Standard+ hỗ trợ tốt hơn), hỗ trợ copy/paste, file transfer.',
                ]
            },
            {
                h: 'Service endpoints', body: [
                    'Mặc định VM gọi storage/SQL qua endpoint public của PaaS (traffic vẫn trong backbone Azure nếu cùng region, nhưng về mặt PaaS là cửa public).',
                    'Bật <strong>service endpoint</strong> (vd Microsoft.Storage) trên subnet → traffic từ subnet tới PaaS đi đường tối ưu Azure, và PaaS firewall có thể <strong>chỉ cho subnet này</strong> (khoá cửa public với thiên hạ).',
                    'Giới hạn: PaaS vẫn có IP public — chỉ là firewall chọn khách. Muốn PaaS có IP PRIVATE trong VNet bạn → private endpoint (ngày 48).',
                ]
            },
        ],
        commands: [
            { label: 'Tạo Bastion', code: 'az network vnet subnet create -g rg-demo --vnet-name vnet-app \\\n  --name AzureBastionSubnet --address-prefixes 10.0.255.0/26\naz network public-ip create -g rg-demo --name pip-bastion --sku Standard\naz network bastion create -g rg-demo --name bastion-app \\\n  --public-ip-address pip-bastion --vnet-name vnet-app --sku Basic' },
            { label: 'Bật service endpoint Storage', code: 'az network vnet subnet update -g rg-demo --vnet-name vnet-app \\\n  --name subnet-web --service-endpoints Microsoft.Storage' },
            { label: 'Khoá storage theo subnet', code: 'az storage account network-rule add --account-name stcontoso2026 \\\n  -g rg-demo --vnet-name vnet-app --subnet subnet-web\naz storage account update --name stcontoso2026 -g rg-demo --default-action Deny' },
        ],
        examTips: [
            'RDP/SSH an toàn không public IP cho VM → Bastion (không phải jumpbox tự dựng).',
            'AzureBastionSubnet tối thiểu /26 — tên bắt buộc.',
            'Service endpoint: PaaS vẫn public IP, firewall chọn subnet. Private endpoint: PaaS mang IP private vào VNet.',
            'Bastion tính tiền theo giờ — không phải miễn phí.',
            'Kết nối Bastion qua portal 443 — công ty chặn 3389/22 vẫn quản trị được.',
        ],
        lab: {
            title: 'Quản trị không public IP', steps: [
                'Tạo VM không public IP trong subnet-web.',
                'Deploy Bastion, Connect → Bastion từ portal → SSH trong browser.',
                'Bật service endpoint Microsoft.Storage trên subnet-web.',
                'Khoá storage firewall chỉ cho subnet → VM đọc được, máy nhà bị chặn.',
            ]
        },
        links: [
            { label: 'Bastion overview', url: 'https://learn.microsoft.com/azure/bastion/bastion-overview' },
            { label: 'Service endpoints', url: 'https://learn.microsoft.com/azure/virtual-network/virtual-network-service-endpoints-overview' },
        ],
    },
    {
        day: 48, phase: 4, type: 'lesson',
        title: 'Private endpoints & Private Link',
        summary: 'Mang PaaS vào thẳng VNet bằng IP private — cửa public đóng hẳn. So sánh kỹ với service endpoint.',
        goals: [
            'Tạo private endpoint cho storage, hiểu NIC + private IP sinh ra',
            'Hiểu DNS private zone tự sinh (privatelink.*)',
            'So sánh private endpoint vs service endpoint theo 4 tiêu chí',
        ],
        sections: [
            {
                h: 'Private endpoint là gì?', body: [
                    '<strong>Private endpoint</strong> = một NIC trong subnet của BẠN, mang IP private (vd 10.0.1.7), nối riêng tới MỘT tài nguyên PaaS (1 storage account, 1 SQL server...). Từ VNet, gọi PaaS qua IP đó — như thể PaaS là máy trong mạng bạn.',
                    'Cửa public của PaaS có thể <strong>đóng hoàn toàn</strong> (Disabled). On-prem qua VPN/ER cũng với tới private endpoint — service endpoint thì không (chỉ từ subnet bật).',
                ]
            },
            {
                h: 'DNS — mảnh hay gây lỗi', body: [
                    'Tên public <code>st.blob.core.windows.net</code> phải resolve ra IP private khi ở trong VNet. Azure tạo <strong>private DNS zone</strong> <code>privatelink.blob.core.windows.net</code> + A record, link vào VNet → CNAME public trỏ vào zone private.',
                    'Quên link DNS zone vào VNet = resolve vẫn ra IP public = tưởng private endpoint hỏng. Đây là lỗi số 1 thực tế.',
                ]
            },
            {
                h: 'So sánh hai anh em', table: {
                    head: ['Tiêu chí', 'Service endpoint', 'Private endpoint'],
                    rows: [
                        ['IP của PaaS', 'Vẫn public', 'IP private trong VNet bạn'],
                        ['Phạm vi khoá', 'Theo subnet (mọi account cùng service)', 'Từng tài nguyên cụ thể'],
                        ['On-prem qua VPN dùng được?', 'Không trực tiếp', 'Có'],
                        ['Chi phí', 'Miễn phí', 'Tính tiền theo giờ + data'],
                        ['DNS', 'Không đổi', 'Cần private DNS zone'],
                    ],
                }, body: [
                    'Private Link là nền tảng; private endpoint là phía bạn dùng; <strong>Private Link Service</strong> là phía bạn LÀM NHÀ CUNG CẤP — expose service của mình sau Standard LB cho khách hàng khác nối private tới.',
                ]
            },
        ],
        commands: [
            { label: 'Tạo private endpoint cho blob', code: 'az network private-endpoint create -g rg-demo --name pe-st \\\n  --vnet-name vnet-app --subnet subnet-web \\\n  --private-connection-resource-id <storage-id> \\\n  --group-id blob --connection-name st-conn' },
            { label: 'Tạo + link private DNS zone', code: 'az network private-dns zone create -g rg-demo --name privatelink.blob.core.windows.net\naz network private-dns link vnet create -g rg-demo --zone-name privatelink.blob.core.windows.net \\\n  --name link-app --virtual-network vnet-app --registration-enabled false' },
            { label: 'Đóng cửa public', code: 'az storage account update --name stcontoso2026 -g rg-demo \\\n  --public-network-access Disabled' },
        ],
        examTips: [
            'On-prem cần đụng PaaS qua VPN private → private endpoint (service endpoint không với tới).',
            'Khoá từng account riêng lẻ → private endpoint; service endpoint khoá theo service.',
            'Lỗi resolve ra public IP → thiếu private DNS zone link.',
            'Service endpoint miễn phí; private endpoint tính tiền.',
            'Expose service của mình cho tenant khác private → Private Link Service sau Standard LB.',
        ],
        lab: {
            title: 'PaaS vào mạng riêng', steps: [
                'Tạo private endpoint blob + DNS zone + link VNet.',
                'Từ VM: nslookup st...blob.core.windows.net → thấy IP 10.0.x.x.',
                'Đóng public access → máy nhà chết, VM vẫn đọc.',
                'Gỡ DNS link → nslookup ra public lại → hiểu vai trò DNS.',
            ]
        },
        links: [
            { label: 'Private Link overview', url: 'https://learn.microsoft.com/azure/private-link/private-link-overview' },
            { label: 'Private endpoint DNS', url: 'https://learn.microsoft.com/azure/private-link/private-endpoint-dns' },
        ],
    },
    {
        day: 49, phase: 4, type: 'lesson',
        title: 'Azure DNS: public zone, record & private zone',
        summary: 'Host domain trên Azure DNS, hiểu các loại record; private zone phân giải tên nội bộ trong VNet.',
        goals: [
            'Tạo public zone, thêm A/CNAME/TXT record',
            'Tạo private zone + VNet link, auto-registration cho VM',
            'Hiểu alias record trỏ tài nguyên Azure',
        ],
        sections: [
            {
                h: 'Public DNS zone', body: [
                    'Mua domain ở registrar → trỏ NS về Azure DNS (4 nameserver Azure cấp) → quản lý record trên Azure. Azure DNS KHÔNG bán domain — chỉ host zone.',
                ], table: {
                    head: ['Record', 'Ánh xạ', 'Ví dụ'],
                    rows: [
                        ['A', 'tên → IPv4', 'www → 20.30.40.50'],
                        ['AAAA', 'tên → IPv6', 'www → 2001:db8::1'],
                        ['CNAME', 'tên → tên khác', 'shop → webcontoso.azurewebsites.net'],
                        ['TXT', 'văn bản (verify, SPF)', '@ → "MS=ms123456"'],
                        ['MX', 'mail server', '@ → mail.contoso.com'],
                        ['Alias (A/AAAA/CNAME)', 'trỏ thẳng tài nguyên Azure', 'www → public IP resource (tự cập nhật khi IP đổi)'],
                    ],
                }, body: [
                    'CNAME không đặt ở apex (root domain contoso.com) theo chuẩn DNS — Azure <strong>alias record</strong> giải quyết: A record ở apex trỏ thẳng public IP resource.',
                ]
            },
            {
                h: 'Private DNS zone', body: [
                    'Zone chỉ resolve TRONG các VNet được link (không ra internet). Tên tự do: contoso.internal. Link 1 zone tới nhiều VNet (resolution); bật <strong>auto-registration</strong> trên 1 link → VM trong VNet đó tự đăng ký A record (vm1.contoso.internal).',
                    'Một VNet link được nhiều zone resolution nhưng chỉ 1 zone registration. Private zone cũng là mảnh DNS của private endpoint (ngày 48).',
                ]
            },
        ],
        commands: [
            { label: 'Public zone + record', code: 'az network dns zone create -g rg-demo --name contoso.com\naz network dns record-set a add-record -g rg-demo --zone-name contoso.com \\\n  --record-set-name www --ipv4-address 20.30.40.50' },
            { label: 'Private zone + link + auto-register', code: 'az network private-dns zone create -g rg-demo --name contoso.internal\naz network private-dns link vnet create -g rg-demo --zone-name contoso.internal \\\n  --name link-app --virtual-network vnet-app --registration-enabled true' },
            { label: 'Thêm record private', code: 'az network private-dns record-set a add-record -g rg-demo \\\n  --zone-name contoso.internal --record-set-name db --ipv4-address 10.0.2.4' },
        ],
        examTips: [
            'Azure DNS host zone, KHÔNG bán domain.',
            'Apex không CNAME được → alias record A trỏ resource Azure.',
            'Auto-registration: VM tự ghi A record vào private zone — chỉ 1 zone registration/VNet.',
            'Private zone cần VNet link mới resolve.',
            'NS delegation ở registrar là bước bắt buộc trước khi Azure DNS phục vụ.',
        ],
        lab: {
            title: 'Tên nội bộ tự động', steps: [
                'Tạo private zone contoso.internal, link vnet-app bật registration.',
                'Tạo VM mới → chờ phút → thấy A record tự xuất hiện.',
                'Từ VM khác: ping vm-moi.contoso.internal → thông.',
                'Thêm record tay db → 10.0.2.4, ping db.contoso.internal.',
                '(Có domain thật) tạo public zone, xem 4 NS để trỏ.',
            ]
        },
        links: [
            { label: 'Azure DNS overview', url: 'https://learn.microsoft.com/azure/dns/dns-overview' },
            { label: 'Private DNS', url: 'https://learn.microsoft.com/azure/dns/private-dns-overview' },
        ],
    },
    {
        day: 50, phase: 4, type: 'lesson',
        title: 'Load Balancer: public/internal, probe & rule',
        summary: 'Cân tải lớp 4 (TCP/UDP): chia kết nối vào pool VM khoẻ mạnh, health probe loại máy chết tự động.',
        goals: [
            'Phân biệt public/internal LB, Basic/Standard SKU',
            'Cấu hình frontend → rule → probe → backend pool',
            'Hiểu session persistence và outbound rules',
        ],
        sections: [
            {
                h: 'Load Balancer L4', body: [
                    'Chia traffic TCP/UDP theo 5-tuple hash — KHÔNG hiểu HTTP/URL (đó là App Gateway ngày 51). Siêu nhanh, độ trễ thấp, hợp mọi protocol TCP.',
                    '<strong>Public LB</strong>: frontend public IP, nhận traffic internet. <strong>Internal LB</strong>: frontend IP private trong subnet — cân tải giữa các tầng nội bộ (web → app).',
                ]
            },
            {
                h: 'Các mảnh ghép', table: {
                    head: ['Mảnh', 'Vai trò'],
                    rows: [
                        ['Frontend IP', 'Cửa nhận traffic (public hoặc private)'],
                        ['Backend pool', 'Danh sách VM/NIC/VMSS nhận traffic'],
                        ['Health probe', 'Hỏi máy khoẻ không (HTTP/TCP, interval, số lần fail) — chết thì loại khỏi vòng chia'],
                        ['LB rule', 'frontend port → backend port + probe + persistence'],
                        ['Inbound NAT rule', 'port riêng → 1 máy cụ thể (RDP từng VM)'],
                        ['Outbound rule', 'VM không public IP ra internet qua LB (SNAT)'],
                    ],
                }, body: [
                    'Session persistence: None (mặc định, 5-tuple), ClientIP (2-tuple), ClientIP+Protocol (3-tuple) — dính phiên cho app cần sticky.',
                    'Standard SKU: bắt buộc backend có NSG cho phép, zone-redundant, SLA 99.99%, probe HTTPS. Basic đang retire — học Standard.',
                ]
            },
        ],
        commands: [
            { label: 'Tạo public LB + probe + rule', code: 'az network lb create -g rg-demo --name lb-web --sku Standard \\\n  --public-ip-address pip-lb --frontend-ip-name fe-web --backend-pool-name be-web\naz network lb probe create -g rg-demo --lb-name lb-web --name probe-http \\\n  --protocol Http --port 80 --path /\naz network lb rule create -g rg-demo --lb-name lb-web --name rule-http \\\n  --frontend-ip-name fe-web --backend-pool-name be-web \\\n  --protocol Tcp --frontend-port 80 --backend-port 80 --probe-name probe-http' },
            { label: 'Thêm VM vào pool', code: 'az network nic ip-config address-pool add -g rg-demo \\\n  --nic-name vm-web1-nic --ip-config-name ipconfig1 \\\n  --lb-name lb-web --address-pool be-web' },
        ],
        examTips: [
            'LB = L4 (TCP/UDP), không đọc URL — routing theo path là App Gateway.',
            'Probe fail → máy bị loại khỏi chia tải, không phải bị xoá.',
            'Internal LB cho cân tải giữa tầng nội bộ.',
            'Session persistence ClientIP cho app sticky session.',
            'Standard LB backend phải được NSG allow (closed by default).',
        ],
        lab: {
            title: 'Hai web sau một cửa', steps: [
                '2 VM nginx trả về hostname khác nhau.',
                'Tạo Standard public LB, probe HTTP /, rule 80.',
                'Gọi IP LB nhiều lần → thấy luân phiên 2 máy.',
                'Tắt nginx 1 máy → probe fail → traffic dồn về máy sống.',
                'Bật lại → tự quay vào pool.',
            ]
        },
        links: [
            { label: 'Load Balancer overview', url: 'https://learn.microsoft.com/azure/load-balancer/load-balancer-overview' },
            { label: 'Health probes', url: 'https://learn.microsoft.com/azure/load-balancer/load-balancer-custom-probe-overview' },
        ],
    },
    {
        day: 51, phase: 4, type: 'lesson',
        title: 'Application Gateway & chọn LB đúng loại',
        summary: 'Cân tải lớp 7: routing theo URL/host, SSL termination, WAF. Bảng so sánh LB vs AppGW vs Front Door vs Traffic Manager.',
        goals: [
            'Cấu hình URL path-based routing (/images → pool A)',
            'Hiểu SSL termination, WAF, autoscale của AppGW',
            'Chọn đúng dịch vụ cân tải theo tình huống (bảng quyết định)',
        ],
        sections: [
            {
                h: 'Application Gateway (L7)', body: [
                    'Hiểu HTTP/HTTPS: routing theo <strong>URL path</strong> (/images/* → pool ảnh, /api/* → pool API), theo <strong>hostname</strong> (multi-site), rewrite header, redirect, cookie affinity.',
                    '<strong>SSL termination</strong>: giải mã TLS tại gateway → backend nhận HTTP nhẹ hơn (hoặc end-to-end TLS nếu cần). <strong>WAF</strong> (Web Application Firewall) tier WAF_v2: chặn SQL injection, XSS theo OWASP rules.',
                    'Deploy vào subnet riêng (AppGW subnet), SKU Standard_v2/WAF_v2 hỗ trợ autoscale + zone. Chỉ HTTP/HTTPS/WebSocket — không cân tải TCP thô.',
                ]
            },
            {
                h: 'Bảng quyết định cân tải', table: {
                    head: ['Dịch vụ', 'Lớp', 'Phạm vi', 'Dùng khi'],
                    rows: [
                        ['Load Balancer', 'L4 TCP/UDP', 'Trong region', 'Mọi protocol, độ trễ thấp, VM/VMSS'],
                        ['Application Gateway', 'L7 HTTP', 'Trong region', 'URL routing, WAF, SSL offload'],
                        ['Front Door', 'L7 HTTP', 'TOÀN CẦU', 'CDN + WAF + tăng tốc global, failover region'],
                        ['Traffic Manager', 'DNS', 'TOÀN CẦU', 'Điều hướng DNS theo performance/priority/geo — không phải proxy'],
                    ],
                }, body: [
                    'Kết hợp hay gặp: Front Door (global) → AppGW (region, WAF) → Internal LB (tầng app) → VM.',
                    'Traffic Manager trả về DNS endpoint — traffic KHÔNG đi qua nó (khác Front Door là proxy thật).',
                ]
            },
        ],
        commands: [
            { label: 'Tạo AppGW v2 (rút gọn)', code: 'az network application-gateway create -g rg-demo --name agw-web \\\n  --sku Standard_v2 --vnet-name vnet-app --subnet subnet-agw \\\n  --public-ip-address pip-agw --capacity 2 \\\n  --servers 10.0.1.4 10.0.1.5' },
            { label: 'URL path routing', code: 'az network application-gateway url-path-map create -g rg-demo \\\n  --gateway-name agw-web --name map-path --default-address-pool pool-web \\\n  --default-http-settings http-set\naz network application-gateway url-path-map rule create -g rg-demo \\\n  --gateway-name agw-web --path-map-name map-path --name images \\\n  --paths "/images/*" --address-pool pool-images --http-settings http-set' },
        ],
        examTips: [
            'Routing theo URL/path/hostname → AppGW (LB không đọc được URL).',
            'Global HTTP + CDN + WAF → Front Door; global DNS-based → Traffic Manager.',
            'WAF chặn SQLi/XSS nằm ở AppGW WAF tier hoặc Front Door WAF.',
            'Traffic Manager không proxy traffic — chỉ trả DNS.',
            'AppGW cần subnet riêng, không chung với VM.',
        ],
        lab: {
            title: 'Chia đường theo URL', steps: [
                '2 pool: VM chạy web thường và VM phục vụ /images.',
                'Tạo AppGW Standard_v2, url-path-map /images/* → pool ảnh.',
                'Gọi / → web thường; /images/cat.jpg → pool ảnh.',
                'Bật WAF Detection, gửi request ?q=<script> → xem log chặn.',
                'Vẽ sơ đồ Front Door → AppGW → ILB cho hệ global.',
            ]
        },
        links: [
            { label: 'App Gateway overview', url: 'https://learn.microsoft.com/azure/application-gateway/overview' },
            { label: 'Load-balancing options', url: 'https://learn.microsoft.com/azure/architecture/guide/technology-choices/load-balancing-overview' },
        ],
    },
    {
        day: 52, phase: 4, type: 'quiz',
        title: '🔁 Quiz: Chốt Networking (ngày 42–51)',
        summary: '5 câu CIDR, NSG, routing, private endpoint và chọn load balancer — trọn mảng mạng.',
        goals: ['Củng cố ngày 42–51', 'Nhớ: −5 IP, priority nhỏ thắng, UDR > BGP > system, PE vs SE'],
        sections: [],
        quiz: [
            {
                q: 'Subnet 10.0.1.0/27. Bao nhiêu IP gán được cho VM?',
                opts: ['32', '27', '30'],
                ok: 1, why: '/27 = 32 IP, trừ 5 reserved (.0, .1, .2, .3, .31) = 27.'
            },
            {
                q: 'NSG có Allow 80 priority 200 và Deny 80 priority 150 từ Internet. Kết quả?',
                opts: ['Allow — rule Allow ưu tiên', 'Deny — priority 150 nhỏ hơn, khớp trước', 'Cả hai cùng áp'],
                ok: 1, why: 'Số NHỎ ưu tiên cao, gặp khớp đầu tiên là dừng → Deny 150 thắng.'
            },
            {
                q: 'On-prem qua VPN cần đọc storage với cửa public ĐÓNG hoàn toàn. Chọn gì?',
                opts: ['Service endpoint', 'Private endpoint', 'Firewall cho IP on-prem'],
                ok: 1, why: 'Private endpoint mang IP private vào VNet — VPN với tới. Service endpoint chỉ từ subnet trong Azure, và PaaS vẫn public.'
            },
            {
                q: 'Mọi traffic internet của subnet phải qua Azure Firewall kiểm duyệt. Cấu hình?',
                opts: ['NSG deny Internet', 'UDR 0.0.0.0/0 → Virtual appliance (firewall)', 'Bắt buộc qua Bastion'],
                ok: 1, why: 'Forced tunneling = UDR default route trỏ NVA/firewall. NSG chỉ allow/deny, không lái đường.'
            },
            {
                q: 'Web toàn cầu cần CDN + WAF + failover giữa các region theo HTTP. Chọn gì?',
                opts: ['Traffic Manager', 'Azure Front Door', 'Standard Load Balancer'],
                ok: 1, why: 'Front Door: L7 global, CDN, WAF, proxy thật. TM chỉ DNS không WAF/CDN; LB chỉ trong region.'
            },
        ],
        commands: [], examTips: [], links: [],
    }
);