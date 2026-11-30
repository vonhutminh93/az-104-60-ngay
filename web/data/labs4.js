/* LABS chi tiết — Ngày 42–52 (Networking) */
window.LABS = window.LABS || {};

window.LABS[42] = {
    title: 'Quy hoạch VNet, subnet và tính IP',
    intro: 'Mục tiêu: chia dải IP đúng, tạo VNet + nhiều subnet, thấy 5 IP reserved.',
    tasks: [
        {
            t: 'Vẽ tay trước', time: '6 phút',
            do: ['Lấy giấy: VNet 10.0.0.0/16 chia 4 subnet /24 (web, app, db, bastion). Tính số IP mỗi subnet (256 − 5 = 251).'],
            expect: 'Có bản vẽ trước khi gõ lệnh — thói quen của architect.',
        },
        {
            t: 'Tạo VNet + subnet', time: '8 phút',
            cmds: [{ label: 'VNet + web', code: 'az group create -n rg-net -l southeastasia\naz network vnet create -g rg-net -n vnet-app --address-prefix 10.0.0.0/16 \\\n  --subnet-name subnet-web --subnet-prefix 10.0.1.0/24' }],
            expect: 'VNet + subnet-web tạo xong.',
        },
        {
            t: 'Thêm các subnet', time: '6 phút',
            cmds: [{ label: 'app, db', code: 'az network vnet subnet create -g rg-net --vnet-name vnet-app \\\n  -n subnet-app --address-prefix 10.0.2.0/24\naz network vnet subnet create -g rg-net --vnet-name vnet-app \\\n  -n subnet-db --address-prefix 10.0.3.0/24' }],
            expect: '3 subnet, dải không chồng lấn.',
        },
        {
            t: 'Thử subnet chồng lấn', time: '4 phút',
            cmds: [{ label: 'Gây lỗi có chủ đích', code: 'az network vnet subnet create -g rg-net --vnet-name vnet-app \\\n  -n subnet-lanh --address-prefix 10.0.1.128/25' }],
            expect: 'Lỗi overlap (10.0.1.128/25 nằm trong 10.0.1.0/24). → CIDR không được đè nhau.',
        },
        {
            t: 'Tính /29', time: '4 phút',
            do: ['Tạo subnet /29 → đếm IP dùng được.'],
            cmds: [{ label: 'Subnet tí hon', code: 'az network vnet subnet create -g rg-net --vnet-name vnet-app \\\n  -n subnet-nho --address-prefix 10.0.9.0/29' }],
            expect: '8 IP − 5 reserved = 3 dùng được. Portal hiển thị "Number of IP addresses available: 3".',
            warn: '/29 là nhỏ nhất Azure cho phép. 5 IP reserved: .0 network, .1 gateway, .2+.3 DNS, .255 broadcast.',
        },
    ],
    checklist: ['VNet /16 chia 4 subnet /24.', 'Chồng lấn bị từ chối.', '/29 còn 3 IP.'],
    cleanup: ['Giữ rg-net cho các ngày 43–48.'],
};

window.LABS[43] = {
    title: 'Peering 2 VNet và chứng minh non-transitive',
    intro: 'Mục tiêu: nối mạng, ping private IP, rồi chứng minh A-B-C không tự thông A-C.',
    prereq: ['vnet-app từ ngày 42. Tạo thêm vnet-b (10.1.0.0/16) và vnet-c (10.2.0.0/16), mỗi cái 1 subnet + 1 VM nhỏ.'],
    tasks: [
        {
            t: 'Dựng vnet-b + VM', time: '12 phút',
            cmds: [{ label: 'VNet B + VM', code: 'az network vnet create -g rg-net -n vnet-b --address-prefix 10.1.0.0/16 \\\n  --subnet-name subnet-b --subnet-prefix 10.1.1.0/24\naz vm create -g rg-net -n vm-b --vnet-name vnet-b --subnet subnet-b \\\n  --image Ubuntu2204 --size Standard_B1s --admin-username azureuser --generate-ssh-keys' }],
            expect: 'vm-b có IP private 10.1.x.x.',
        },
        {
            t: 'Ping khi CHƯA peer', time: '6 phút',
            do: ['SSH vm-a (trong vnet-app) → ping IP private của vm-b.'],
            expect: 'FAIL — 2 VNet chưa nối.',
        },
        {
            t: 'Peering 2 chiều', time: '8 phút',
            cmds: [{ label: 'A→B và B→A', code: 'VA=$(az network vnet show -g rg-net -n vnet-app --query id -o tsv)\nVB=$(az network vnet show -g rg-net -n vnet-b --query id -o tsv)\naz network vnet peering create -g rg-net -n a-to-b --vnet-name vnet-app \\\n  --remote-vnet $VB --allow-vnet-access\naz network vnet peering create -g rg-net -n b-to-a --vnet-name vnet-b \\\n  --remote-vnet $VA --allow-vnet-access' }],
            expect: 'Ping 2 chiều giờ THÔNG.',
            warn: 'Thiếu 1 chiều → không thông. Phải tạo CẢ HAI.',
        },
        {
            t: 'Chứng minh non-transitive', time: '12 phút',
            do: [
                'Tạo vnet-c + peer B↔C (2 chiều).',
                'Từ vm-a ping IP riêng vm-c.',
            ],
            cmds: [{ label: 'Peer B-C', code: 'VC=$(az network vnet create -g rg-net -n vnet-c --address-prefix 10.2.0.0/16 \\\n  --subnet-name subnet-c --subnet-prefix 10.2.1.0/24 --query newVnet.id -o tsv)\nVBid=$(az network vnet show -g rg-net -n vnet-b --query id -o tsv)\naz network vnet peering create -g rg-net -n b-to-c --vnet-name vnet-b \\\n  --remote-vnet $VC --allow-vnet-access\naz network vnet peering create -g rg-net -n c-to-b --vnet-name vnet-c \\\n  --remote-vnet $VBid --allow-vnet-access' }],
            expect: 'vm-a ping vm-c → THẤT BẠI. A-B, B-C nhưng không A-C → peering không bắc cầu.',
        },
    ],
    checklist: ['Peering cần 2 chiều.', 'Dải không chồng lấn mới peer được.', 'A-B-C không tự thông A-C.'],
    cleanup: ['Giữ rg-net. Có thể deallocate VM sau lab.'],
};

window.LABS[44] = {
    title: 'NSG chặn/mở và priority — thấy bằng mắt',
    intro: 'Mục tiêu: dựng nginx, dùng NSG bật/tắt port, và chứng minh priority số nhỏ thắng.',
    prereq: ['1 VM trong subnet-web có nginx (cài nhanh bằng extension).'],
    tasks: [
        {
            t: 'VM + nginx', time: '12 phút',
            cmds: [{ label: 'VM web + nginx', code: 'az vm create -g rg-net -n vm-web --vnet-name vnet-app --subnet subnet-web \\\n  --image Ubuntu2204 --size Standard_B1s --admin-username azureuser --generate-ssh-keys\naz vm extension set -g rg-net --vm-name vm-web --name CustomScript \\\n  --publisher Microsoft.Azure.Extensions \\\n  --settings \'{"commandToExecute":"apt-get update && apt-get install -y nginx"}\'' }],
            expect: 'curl http://<public-ip> ra nginx.',
        },
        {
            t: 'Tạo NSG deny port 80', time: '6 phút',
            do: ['Kiểm tra NSG gắn NIC/subnet → thêm rule Deny 80 priority 120.'],
            cmds: [{ label: 'Chặn 80', code: 'NSG=$(az network nsg list -g rg-net --query "[0].name" -o tsv)\naz network nsg rule create -g rg-net --nsg-name $NSG -n chan-80 \\\n  --priority 120 --direction Inbound --protocol Tcp \\\n  --destination-port-ranges 80 --access Deny' }],
            expect: 'curl http:// → TIMEOUT (bị chặn).',
        },
        {
            t: 'Priority số nhỏ thắng', time: '6 phút',
            do: ['Thêm rule Allow 80 priority 130 (LỚN hơn 120) → vẫn chặn. Đổi Deny lên priority 140 → Allow 130 thắng, web mở.'],
            cmds: [{ label: 'Allow priority 130', code: 'az network nsg rule create -g rg-net --nsg-name $NSG -n cho-80 \\\n  --priority 130 --direction Inbound --protocol Tcp \\\n  --destination-port-ranges 80 --access Allow' }],
            expect: 'Rule khớp đầu tiên theo priority quyết định. 120 < 130 → Deny xử trước → chặn.',
            warn: 'Đây là quy tắc VÀNG: priority NHỎ hơn = ưu tiên cao hơn.',
        },
        {
            t: 'ASG thay vì IP', time: '8 phút',
            do: ['Tạo ASG web-asg, gán NIC vm-web vào, viết rule theo ASG.'],
            cmds: [{ label: 'ASG', code: 'az network asg create -g rg-net --name web-asg\naz network nic ip-config update -g rg-net --nic-name vm-web-nic \\\n  --name ipconfig --application-security-groups web-asg' }],
            expect: 'Rule "source = web-asg" thay vì liệt kê IP.',
        },
    ],
    checklist: ['Deny priority nhỏ chặn được Allow priority lớn.', 'Default inbound deny 65001.', 'ASG gom VM theo vai trò.'],
    cleanup: ['Giữ rg-net.'],
};

window.LABS[45] = {
    title: 'Debug mạng: effective rules, IP flow verify',
    intro: 'Mục tiêu: dùng Network Watcher tìm đúng rule đang chặn traffic.',
    prereq: ['vm-web + NSG từ ngày 44, port 80 đang bị Deny (rule chan-80).'],
    tasks: [
        {
            t: 'Xem effective rules', time: '6 phút',
            do: ['Portal → vm-web → Networking → Effective security rules (hoặc CLI).'],
            cmds: [{ label: 'CLI', code: 'az network nic list-effective-nsg -g rg-net --name vm-web-nic \\\n  --query "value[0].effectiveSecurityRules[].{ten:name,hd:access,priority:priority}" -o table | head' }],
            expect: 'Bảng hợp nhất rule từ NIC + subnet, sắp theo priority — thấy chan-80 Deny.',
        },
        {
            t: 'IP flow verify', time: '6 phút',
            cmds: [{ label: 'Hỏi "gói này có qua không"', code: 'az network watcher test-ip-flow -g rg-net --vm vm-web \\\n  --direction Inbound --protocol TCP \\\n  --local 10.0.1.4:80 --remote 8.8.8.8:52100' }],
            expect: 'Action: Deny + Rule: chan-80 → chỉ đích danh thủ phạm.',
            warn: 'IP flow verify là công cụ số 1 khi "không truy cập được".',
        },
        {
            t: 'Sửa rồi verify lại', time: '6 phút',
            do: ['Đổi priority chan-80 lên 200 → chạy lại IP flow verify.'],
            cmds: [{ label: 'Hạ priority Deny', code: 'az network nsg rule update -g rg-net --nsg-name $NSG -n chan-80 --priority 200\naz network watcher test-ip-flow -g rg-net --vm vm-web --direction Inbound \\\n  --protocol TCP --local 10.0.1.4:80 --remote 8.8.8.8:52100' }],
            expect: 'Bây giờ Allow (rule cho-80 priority 130 khớp trước).',
        },
        {
            t: 'Next hop', time: '5 phút',
            cmds: [{ label: 'Đường đi gói tin', code: 'az network watcher show-next-hop -g rg-net --vm vm-web \\\n  --source-ip 10.0.1.4 --dest-ip 8.8.8.8' }],
            expect: 'NextHopType = Internet.',
        },
    ],
    checklist: ['Effective rules = hợp nhất.', 'IP flow verify gọi tên rule chặn.', 'Next hop cho biết hướng routing.'],
    cleanup: ['Đặt lại chan-80 priority 120 nếu muốn giữ nguyên.'],
};

window.LABS[46] = {
    title: 'UDR lái traffic (forced tunneling)',
    intro: 'Mục tiêu: tạo route table ép traffic internet đi qua một "giả lập firewall", xem effective routes.',
    prereq: ['vm-web + 1 VM thứ hai làm NVA (bật IP forwarding).'],
    tasks: [
        {
            t: 'Tạo NVA giả', time: '10 phút',
            do: ['VM nhỏ subnet khác, bật IP forwarding trên NIC.'],
            cmds: [{ label: 'NVA', code: 'az vm create -g rg-net -n vm-nva --vnet-name vnet-app --subnet subnet-app \\\n  --image Ubuntu2204 --size Standard_B1s --admin-username azureuser --generate-ssh-keys\naz network nic update -g rg-net --name vm-nva-nic --ip-forwarding true' }],
            expect: 'NIC vm-nva có ipForwardingEnabled = true.',
            warn: 'Thiếu IP forwarding thì NVA vứt gói không phải của nó.',
        },
        {
            t: 'Route table 0.0.0.0/0 → NVA', time: '8 phút',
            cmds: [{ label: 'UDR', code: 'NVAPRIVATE=$(az vm list-ip-addresses -g rg-net -n vm-nva --query "[0].virtualMachine.network.privateIpAddresses[0]" -o tsv)\naz network route-table create -g rg-net --name rt-forced\naz network route-table route create -g rg-net --route-table-name rt-forced \\\n  -n to-nva --address-prefix 0.0.0.0/0 \\\n  --next-hop-type VirtualAppliance --next-hop-ip-address $NVAPRIVATE' }],
            expect: 'Route 0/0 trỏ IP riêng NVA.',
        },
        {
            t: 'Gắn subnet & xem effective routes', time: '8 phút',
            do: ['Gắn route table vào subnet-web → xem effective routes NIC vm-web.'],
            cmds: [{ label: 'Gắn + check', code: 'az network vnet subnet update -g rg-net --vnet-name vnet-app \\\n  --name subnet-web --route-table rt-forced\naz network nic show-effective-route-table -g rg-net --name vm-web-nic \\\n  --query "[?addressPrefix==\'0.0.0.0/0\']" -o table' }],
            expect: 'Default route giờ là UDR → NVA (type: VNetLocal→VirtualAppliance).',
            warn: 'UDR 0/0 không đè system route 10.0.0.0/16 — traffic nội bộ vẫn đi thẳng (longest prefix).',
        },
    ],
    checklist: ['UDR đổi next hop internet.', 'Effective routes hiện UDR.', 'NVA cần IP forwarding.'],
    cleanup: ['Gỡ route table: <code>az network vnet subnet update -g rg-net --vnet-name vnet-app --name subnet-web --route-table ""</code>. Deallocate vm-nva.'],
};

window.LABS[47] = {
    title: 'Bastion: RDP/SSH không public IP + service endpoint',
    intro: 'Mục tiêu: quản trị VM không cần public IP, rồi khoá storage theo subnet.',
    prereq: ['vm-web nhưng BỎ public IP (tạo VM nội bộ mới).'],
    tasks: [
        {
            t: 'VM nội bộ (không public IP)', time: '10 phút',
            cmds: [{ label: 'VM private', code: 'az vm create -g rg-net -n vm-private --vnet-name vnet-app --subnet subnet-web \\\n  --image Ubuntu2204 --size Standard_B1s --admin-username azureuser \\\n  --generate-ssh-keys --public-ip-address ""' }],
            expect: 'VM không có public IP → SSH từ ngoài KHÔNG được.',
        },
        {
            t: 'Deploy Bastion', time: '12 phút',
            do: [
                'Tạo AzureBastionSubnet /26 trong vnet-app.',
                'Tạo public IP Standard + Bastion.',
            ],
            cmds: [{ label: 'Bastion', code: 'az network vnet subnet create -g rg-net --vnet-name vnet-app \\\n  --name AzureBastionSubnet --address-prefixes 10.0.254.0/26\naz network public-ip create -g rg-net -n pip-bastion --sku Standard\naz network bastion create -g rg-net -n bastion-app --public-ip-address pip-bastion \\\n  --vnet-name vnet-app --sku Basic' }],
            expect: 'Bastion provisioning xong (~5 phút).',
            warn: 'AzureBastionSubnet PHẢI tên đúng, /26 trở lên.',
        },
        {
            t: 'SSH qua browser', time: '6 phút',
            do: ['vm-private → Bastion → Connect → nhập user/pass → Open.'],
            expect: 'Terminal web bật lên, SSH tới VM không public IP — chỉ dùng port 443.',
        },
        {
            t: 'Service endpoint cho storage', time: '10 phút',
            do: ['Bật Microsoft.Storage trên subnet-web → storage default Deny + rule subnet.'],
            cmds: [{ label: 'Endpoint + khoá', code: 'az network vnet subnet update -g rg-net --vnet-name vnet-app \\\n  --name subnet-web --service-endpoints Microsoft.Storage\naz storage account create -n staz104se -g rg-net -l southeastasia --sku Standard_LRS\naz storage account network-rule add -n staz104se -g rg-net \\\n  --vnet-name vnet-app --subnet subnet-web\naz storage account update -n staz104se -g rg-net --default-action Deny' }],
            expect: 'VM trong subnet đọc được storage; máy ngoài bị chặn.',
        },
    ],
    checklist: ['Bastion SSH được VM private.', 'Không cần mở port 22 ra internet.', 'Service endpoint + Deny khoá storage theo subnet.'],
    cleanup: ['Giữ rg-net tới ngày 48. Deallocate VM khi xong.'],
};

window.LABS[48] = {
    title: 'Private endpoint & Private Link + DNS',
    intro: 'Mục tiêu: cho storage IP riêng trong VNet, đóng public, và chứng minh vai trò private DNS zone.',
    prereq: ['staz104se + vnet-app từ ngày 47.'],
    tasks: [
        {
            t: 'Tạo private endpoint', time: '8 phút',
            do: ['Tạo subnet riêng cho PE (không policy/endpoint) → tạo PE cho blob.'],
            cmds: [{ label: 'Subnet PE + endpoint', code: 'az network vnet subnet create -g rg-net --vnet-name vnet-app \\\n  --name subnet-pe --address-prefix 10.0.4.0/24 \\\n  --private-endpoint-network-policies Disabled\nSTID=$(az storage account show -n staz104se -g rg-net --query id -o tsv)\naz network private-endpoint create -g rg-net -n pe-st --vnet-name vnet-app \\\n  --subnet subnet-pe --private-connection-resource-id $STID \\\n  --group-id blob --connection-name st-conn' }],
            expect: 'PE Provisioned, có private IP (vd 10.0.4.x).',
            warn: 'Subnet PE phải tắt private endpoint network policies.',
        },
        {
            t: 'Private DNS zone + link', time: '8 phút',
            cmds: [{ label: 'Zone + link', code: 'az network private-dns zone create -g rg-net \\\n  --name privatelink.blob.core.windows.net\naz network private-dns link vnet create -g rg-net \\\n  --zone-name privatelink.blob.core.windows.net --name link-app \\\n  --virtual-network vnet-app --registration-enabled false' }],
            expect: 'Zone tạo + link vào vnet-app.',
        },
        {
            t: 'Chứng minh resolve ra IP riêng', time: '8 phút',
            do: ['SSH vm trong vnet-app → nslookup tên blob storage.'],
            cmds: [{ label: 'nslookup trong VM', code: 'nslookup staz104se.blob.core.windows.net' }],
            expect: 'Trả về IP private 10.0.4.x (nhờ CNAME → private zone).',
        },
        {
            t: 'Đóng public & thử', time: '6 phút',
            do: ['Storage → Networking → Public access = Disabled → từ VM đọc vẫn được, từ máy ngoài chết.'],
            cmds: [{ label: 'Đóng public', code: 'az storage account update -n staz104se -g rg-net --public-network-access Disabled' }],
            expect: 'PaaS giờ chỉ vào được qua IP private.',
            warn: 'Nếu quên link DNS zone → nslookup ra IP public → tưởng PE hỏng. Lỗi số 1.',
        },
    ],
    checklist: ['PE có IP riêng trong VNet.', 'Private DNS zone resolve đúng.', 'Public đóng vẫn đọc từ VNet.'],
    cleanup: ['Đặt public-network-access về Enabled trước khi xoá RG để tránh kẹt.'],
};

window.LABS[49] = {
    title: 'Azure DNS: public zone, record, private zone',
    intro: 'Mục tiêu: tạo record, và private zone auto-ghi tên VM.',
    tasks: [
        {
            t: 'Private zone + auto-registration', time: '10 phút',
            do: ['Tạo zone contoso.internal, link vnet-app BẬT registration.'],
            cmds: [{ label: 'Zone + link reg', code: 'az network private-dns zone create -g rg-net --name contoso.internal\naz network private-dns link vnet create -g rg-net --zone-name contoso.internal \\\n  --name link-reg --virtual-network vnet-app --registration-enabled true' }],
            expect: 'VM mới trong vnet-app tự có A record <ten-vm>.contoso.internal.',
            warn: 'Chỉ 1 zone registration / VNet (nhưng link resolution nhiều zone được).',
        },
        {
            t: 'Ping tên nội bộ', time: '6 phút',
            do: ['SSH vm-web → ping vm-private.contoso.internal.'],
            expect: 'Resolve + ping thông bằng tên, không cần IP.',
        },
        {
            t: 'Thêm record tay', time: '5 phút',
            cmds: [{ label: 'A record db', code: 'DBIP=$(az vm list-ip-addresses -g rg-net -n vm-b --query "[0].virtualMachine.network.privateIpAddresses[0]" -o tsv)\naz network private-dns record-set a create -g rg-net \\\n  --zone-name contoso.internal --name db\naz network private-dns record-set a add-record -g rg-net \\\n  --zone-name contoso.internal --record-set-name db --ipv4-address $DBIP' }],
            expect: 'ping db.contoso.internal → ra IP db.',
        },
        {
            t: 'Public zone (đọc, chưa trỏ)', time: '6 phút',
            do: ['Tạo public zone tên miền giả lập → xem 4 NS record.'],
            cmds: [{ label: 'Public zone', code: 'az network dns zone create -g rg-net --name contoso-demo.com\naz network dns record-set ns list -g rg-net --zone-name contoso-demo.com \\\n  --query "[].records[].fqdn" -o tsv' }],
            expect: '4 nameserver Azure — chính là gì bạn phải copy vào registrar để delegate.',
        },
    ],
    checklist: ['Auto-registration ghi tên VM.', 'Public zone có 4 NS.', 'Apex không CNAME → dùng alias.'],
    cleanup: ['Giữ rg-net.'],
};

window.LABS[50] = {
    title: 'Load Balancer + health probe',
    intro: 'Mục tiêu: 2 VM web sau 1 LB public, probe tự loại máy chết.',
    prereq: ['2 VM trong cùng subnet-web, mỗi cái chạy nginx trả hostname khác nhau.'],
    tasks: [
        {
            t: '2 VM web gắn tag', time: '15 phút',
            do: ['VM1 và VM2 cài nginx hiển thị hostname khác nhau.'],
            cmds: [
                { label: 'VM1', code: 'az vm create -g rg-net -n vm-lb1 --vnet-name vnet-app --subnet subnet-web \\\n  --image Ubuntu2204 --size Standard_B1s --admin-username azureuser --generate-ssh-keys' },
                { label: 'VM2', code: 'az vm create -g rg-net -n vm-lb2 --vnet-name vnet-app --subnet subnet-web \\\n  --image Ubuntu2204 --size Standard_B1s --admin-username azureuser --generate-ssh-keys' },
                { label: 'Cài nginx + hostname (chạy qua Run Command)', code: 'az vm run-command invoke -g rg-net -n vm-lb1 --command-id RunShellScript \\\n  --scripts "apt-get update && apt-get install -y nginx && echo May-1 > /var/www/html/index.html && systemctl restart nginx"\naz vm run-command invoke -g rg-net -n vm-lb2 --command-id RunShellScript \\\n  --scripts "apt-get update && apt-get install -y nginx && echo May-2 > /var/www/html/index.html && systemctl restart nginx"' },
            ],
            expect: 'Mỗi VM trả "May-1" / "May-2".',
            warn: 'Standard LB yêu cầu NSG cho phép port 80; VM không cần public IP riêng.',
        },
        {
            t: 'Tạo LB + backend + probe + rule', time: '12 phút',
            cmds: [{ label: 'LB', code: 'az network public-ip create -g rg-net -n pip-lb --sku Standard\naz network lb create -g rg-net -n lb-web --sku Standard --public-ip-address pip-lb \\\n  --frontend-ip-name fe-web --backend-pool-name be-web\naz network lb probe create -g rg-net --lb-name lb-web -n probe-http \\\n  --protocol http --port 80 --path /\naz network lb rule create -g rg-net --lb-name lb-web -n rule-http \\\n  --frontend-ip-name fe-web --backend-pool-name be-web \\\n  --protocol tcp --frontend-port 80 --backend-port 80 --probe-name probe-http' }],
            expect: 'LB tạo xong.',
        },
        {
            t: 'Thêm VM vào pool', time: '8 phút',
            cmds: [{ label: 'Add NICs', code: 'az network nic ip-config address-pool add -g rg-net --nic-name vm-lb1-nic \\\n  --ip-config-name ipconfig_vm-lb1 --lb-name lb-web --address-pool be-web' }],
            expect: 'VM1 vào backend pool.',
        },
        {
            t: 'Gọi LB & thử probe', time: '10 phút',
            do: [
                'curl IP LB nhiều lần → luân phiên 2 máy.',
                'SSH vm-lb1 → systemctl stop nginx → curl lại → chỉ còn máy kia.',
                'Start lại nginx → máy 1 tự quay về pool.',
            ],
            expect: 'Probe phát hiện máy chết → loại khỏi rotation; sống lại → tự vào.',
        },
    ],
    checklist: ['LB chia tải 2 VM.', 'Probe tự loại máy hỏng.', 'Không phải DNS round-robin — LB thật.'],
    cleanup: ['Giữ cho ngày 51 hoặc deallocate VM.'],
};

window.LABS[51] = {
    title: 'App Gateway: path routing & WAF',
    intro: 'Mục tiêu: chia /images vs / theo pool, và bật WAF chặn tấn công.',
    prereq: ['2 pool backend (vm-lb1, vm-lb2 ngày 50) + chứng chỉ tự签 cho test nếu cần.'],
    tasks: [
        {
            t: 'Subnet App Gateway', time: '5 phút',
            cmds: [{ label: 'Subnet AGW', code: 'az network vnet subnet create -g rg-net --vnet-name vnet-app \\\n  --name subnet-agw --address-prefix 10.0.5.0/24' }],
            expect: 'Subnet riêng cho App Gateway.',
        },
        {
            t: 'Tạo App Gateway v2', time: '18 phút',
            do: ['Dùng CLI nhanh (Azure tạo frontend, backend settings, listener).'],
            cmds: [{ label: 'AGW', code: 'az network public-ip create -g rg-net -n pip-agw --sku Standard\naz network application-gateway create -g rg-net -n agw-web --sku Standard_v2 \\\n  --vnet-name vnet-app --subnet subnet-agw --public-ip-address pip-agw \\\n  --capacity 2 --priority 100 --servers 10.0.1.4 10.0.1.5' }],
            expect: 'AGW provisioning (~5-8 phút).',
            warn: 'Tên subnet/IP backend phải khớp thực tế — lấy IP riêng của vm-lb1/2.',
        },
        {
            t: 'URL path routing', time: '12 phút',
            do: ['Tạo backend pool pool-img, http settings, url-path-map: /images/* → pool-img, mặc định → pool-web.'],
            expect: 'Gọi /images/... → pool ảnh; / → pool web.',
        },
        {
            t: 'Bật WAF + test SQLi', time: '10 phút',
            do: ['Cấu hình firewall policy (Prevention mode, OWASP) → gửi request có <script> hoặc OR 1=1.'],
            cmds: [{ label: 'Gọi thử tấn công', code: 'curl "http://<agw-ip>/?q=<script>alert(1)</script>" -i | head -1' }],
            expect: '403 Forbidden + log WAF ghi rule chặn (OWASP).',
            warn: 'Standard_v2 không có WAF — cần tier WAF_v2 hoặc attach WAF policy.',
        },
    ],
    checklist: ['AGW route theo URL.', 'WAF chặn XSS/SQLi.', 'LB (L4) vs AppGW (L7) khác nhau rõ.'],
    cleanup: ['<code>az network application-gateway delete -g rg-net -n agw-web</code> (AGW đắt — xoá ngay sau lab).'],
};

window.LABS[52] = {
    title: 'Quiz Networking + lab mini tổng hợp',
    intro: 'Làm quiz rồi dựng 1 mạng hoàn chỉnh nhỏ để chốt mảng.',
    tasks: [
        { t: 'Quiz trên web', time: '10 phút', do: ['5 câu: /27 IP, priority, PE vs SE, UDR, Front Door.'], expect: '≥4/5.' },
        {
            t: 'Mini architecture', time: '20 phút',
            do: [
                '1 VNet, subnet-web (public), subnet-db (private, NSG chỉ cho subnet-web).',
                'VM web sau LB, VM db không public IP.',
                'Storage + private endpoint.',
            ],
            expect: 'db chỉ web truy cập; internet chỉ tới web; storage private.',
        },
        { t: 'Vẽ sơ đồ', time: '5 phút', do: ['Vẽ lại topology bằng tay.'], expect: 'Nói được đường đi của 1 request từ internet tới DB.' },
    ],
    checklist: ['Quiz ≥4/5.', 'Mạng 3 tầng dựng được.', 'Vẽ sơ đồ không nhìn tài liệu.'],
    cleanup: ['<code>az group delete -n rg-net --yes --no-wait</code> — dọn toàn bộ networking (nhiều VM/LB/AGW đang tốn tiền!).'],
};