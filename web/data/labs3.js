/* LABS chi tiết — Ngày 28–41 (Compute) */
window.LABS = window.LABS || {};

window.LABS[28] = {
    title: 'Đọc & chuyển đổi ARM/Bicep',
    intro: 'Mục tiêu: viết Bicep, build ra JSON, rồi decompile ngược — hiểu 2 file là MỘT.',
    tasks: [
        {
            t: 'Viết storage.bicep', time: '8 phút',
            do: ['Cloud Shell → tạo file bằng nội dung mẫu trong bài (param tenSt, viTri, resource storage, output).'],
            cmds: [{ label: 'Tạo file', code: "cat > storage.bicep <<'EOF'\nparam tenSt string\nparam viTri string = 'southeastasia'\n\nresource st 'Microsoft.Storage/storageAccounts@2023-01-01' = {\n  name: tenSt\n  location: viTri\n  sku: { name: 'Standard_LRS' }\n  kind: 'StorageV2'\n}\n\noutput endpoint string = st.properties.primaryEndpoints.blob\nEOF" }],
            expect: 'File lưu thành công.',
        },
        {
            t: 'Build ra ARM JSON', time: '4 phút',
            cmds: [{ label: 'Compile', code: 'az bicep build --file storage.bicep && cat storage.json | head -30' }],
            expect: 'storage.json xuất hiện, thấy "$schema", parameters, resources — bản ARM của Bicep.',
        },
        {
            t: 'Thêm parameter có allowedValues', time: '6 phút',
            do: ['Sửa: thêm param sku với allowedValues [Standard_LRS, Standard_ZRS] → build lại.'],
            expect: 'JSON có ô allowedValues.',
        },
        {
            t: 'Decompile ngược', time: '5 phút',
            do: ['Lấy 1 ARM template mẫu (quickstart GitHub) → decompile → đọc Bicep.'],
            cmds: [{ label: 'Decompile', code: 'az bicep decompile --file mau.json' }],
            expect: 'Bicep gọn hơn nhiều so với JSON cùng nội dung.',
        },
    ],
    checklist: ['Build Bicep → JSON.', 'Đếm được 4 khối chính trong JSON.', 'Nói được Bicep chỉ là front-end compile ra ARM.'],
    cleanup: ['Xoá file test trong Cloud Shell (rm storage.*).'],
};

window.LABS[29] = {
    title: 'Deploy, what-if và export',
    intro: 'Mục tiêu: deploy Bicep thật, dùng what-if xem trước, export RG đang chạy.',
    prereq: ['storage.bicep từ ngày 28.'],
    tasks: [
        {
            t: 'Deploy vào RG', time: '6 phút',
            cmds: [{ label: 'Deploy', code: 'az group create -n rg-deploy -l southeastasia\naz deployment group create -g rg-deploy --template-file storage.bicep \\\n  --parameters tenSt=staz104dep' }],
            expect: 'Deployment succeeded, storage staz104dep ra đời.',
        },
        {
            t: 'what-if trước khi đổi', time: '6 phút',
            do: ['Sửa sku trong bicep thành Standard_ZRS → chạy what-if TRƯỚC khi deploy.'],
            cmds: [{ label: 'Xem trước', code: 'az deployment group what-if -g rg-deploy --template-file storage.bicep \\\n  --parameters tenSt=staz104dep' }],
            expect: 'Bảng "[Modify] storageAccounts ... sku.name: Standard_LRS → Standard_ZRS".',
        },
        {
            t: 'Complete mode (CHỈ what-if!)', time: '5 phút',
            do: ['Tạo 1 container ngoài template → what-if với --mode Complete.'],
            cmds: [{ label: 'Complete what-if', code: 'az deployment group what-if -g rg-deploy --template-file storage.bicep \\\n  --parameters tenSt=staz104dep --mode Complete' }],
            expect: 'Nó báo sẽ [Delete] container ngoài template! → hiểu sức mạnh Complete mode. ĐỪNG chạy thật.',
            warn: 'Complete mode xoá tài nguyên không có trong template — chạy thật là mất đồ.',
        },
        {
            t: 'Export RG', time: '5 phút',
            cmds: [{ label: 'Export', code: 'az group export -n rg-deploy > exported.json && head -20 exported.json' }],
            expect: 'JSON trạng thái hiện tại — thấy nhiều thuộc tính read-only cần dọn.',
        },
    ],
    checklist: ['Deploy thành công.', 'what-if mô tả đúng thay đổi.', 'Hiểu Complete mode qua what-if mà không mất đồ.'],
    cleanup: ['<code>az group delete -n rg-deploy --yes --no-wait</code>.'],
};

window.LABS[30] = {
    title: 'Dựng VM đủ bộ & gắn data disk',
    intro: 'Mục tiêu: tạo VM Linux, thấy tài nguyên sinh kèm, gắn data disk, chứng minh temp disk mất dữ liệu.',
    tasks: [
        {
            t: 'Tạo VM', time: '10 phút',
            cmds: [{ label: 'VM B2s', code: 'az group create -n rg-vm -l southeastasia\naz vm create -g rg-vm -n vm1 --image Ubuntu2204 --size Standard_B2s \\\n  --admin-username azureuser --generate-ssh-keys' }],
            expect: 'RG chứa: VM, NIC, NSG, VNet, public IP, OS disk.',
            warn: 'Đợi provisioning xong (~2 phút) mới SSH được.',
        },
        {
            t: 'Liệt kê tài nguyên sinh kèm', time: '4 phút',
            cmds: [{ label: 'Xem cả nhóm', code: 'az resource list -g rg-vm --query "[].{loai:type, ten:name}" -o table' }],
            expect: 'Thấy nic, networkSecurityGroup, virtualNetwork, publicIPAddresses, disks.',
        },
        {
            t: 'Temp disk vs data disk', time: '10 phút',
            do: [
                'SSH vào VM (lấy IP từ lệnh trên).',
                'Ghi file vào temp disk (thường /mnt — Windows D:, Linux /mnt/resources).',
                'Deallocate từ Azure → start lại → SSH → file temp MẤT.',
                'Ghi file vào data disk đã mount → deallocate/start lại → file CÒN.',
            ],
            cmds: [
                { label: 'Gắn data disk', code: 'az vm disk attach -g rg-vm --vm-name vm1 --name disk-data --new --size-gb 16' },
                { label: 'Trong Linux: mount data disk', code: 'sudo mkfs.ext4 /dev/sdc && sudo mkdir /data && \\\n  sudo mount /dev/sdc /data && echo "giu-lau-dai" | sudo tee /data/x.txt' },
            ],
            expect: 'Temp mất, data còn → managed disk bền, temp disk không.',
        },
    ],
    checklist: ['Kể được tài nguyên sinh kèm VM.', 'Temp disk mất dữ liệu khi deallocate.', 'Data disk giữ nguyên.'],
    cleanup: ['<code>az vm deallocate -g rg-vm -n vm1</code> (tắt tính tiền compute khi chưa dùng). Nhớ xoá hẳn ở cuối ngày 31.'],
};

window.LABS[31] = {
    title: 'Availability set vs Zone — thấy bằng mắt',
    intro: 'Mục tiêu: dựng cả 2 mô hình, xem fault/update domain và zone của VM.',
    prereq: ['Chọn region hỗ trợ zone (Southeast Asia có).'],
    tasks: [
        {
            t: 'Tạo availability set + 2 VM', time: '12 phút',
            cmds: [{ label: 'Set + VM', code: 'az vm availability-set create -g rg-vm --name avset-web \\\n  --platform-fault-domain-count 3 --platform-update-domain-count 5\naz vm create -g rg-vm -n vm-a1 --image Ubuntu2204 --size Standard_B1s \\\n  --availability-set avset-web --admin-username azureuser --generate-ssh-keys\naz vm create -g rg-vm -n vm-a2 --image Ubuntu2204 --size Standard_B1s \\\n  --availability-set avset-web --admin-username azureuser --generate-ssh-keys' }],
            expect: '2 VM nằm FD/UD khác nhau.',
            cmds: [{ label: 'Xem FD/UD', code: 'az vm list -d -g rg-vm --query "[].{ten:name, fd:platformFaultDomain, ud:platformUpdateDomain}" -o table' }],
        },
        {
            t: 'Tạo 2 VM ở 2 zone', time: '12 phút',
            cmds: [{ label: 'Zonal', code: 'az vm create -g rg-vm -n vm-z1 --image Ubuntu2204 --size Standard_B1s --zone 1 \\\n  --admin-username azureuser --generate-ssh-keys\naz vm create -g rg-vm -n vm-z2 --image Ubuntu2204 --size Standard_B1s --zone 2 \\\n  --admin-username azureuser --generate-ssh-keys' }],
            expect: 'vm-z1 ở zone 1, vm-z2 ở zone 2 → SLA 99.99%.',
            cmds: [{ label: 'Xem zone', code: 'az vm list -g rg-vm --query "[].{ten:name, zone:zones[0]}" -o table' }],
        },
        {
            t: 'Thử thêm VM có sẵn vào set', time: '4 phút',
            do: ['Portal → vm khác → Availability + configuration → tìm cách thêm vào avset.'],
            expect: 'KHÔNG có tuỳ chọn — VM tạo rồi không thêm vào set được.',
            warn: 'Phải tạo lại. Ghi nhớ cho đề.',
        },
    ],
    checklist: ['Set: FD/UD khác nhau.', 'Zone: vm-z1 ≠ vm-z2.', 'Không thêm VM sẵn vào set.'],
    cleanup: ['<code>az vm deallocate -g rg-vm</code> cho cả 4 VM — vẫn tốn disk. Ngày 34 deallocate rồi xoá RG.'],
};

window.LABS[32] = {
    title: 'VMSS tự co giãn theo CPU',
    intro: 'Mục tiêu: dựng đàn VM, đốt CPU, xem nó tự scale out rồi scale in.',
    prereq: ['Xoá bớt VM ngày 31 nếu cần tiết kiệm quota.'],
    tasks: [
        {
            t: 'Tạo VMSS Uniform', time: '15 phút',
            cmds: [{ label: 'Scale set 2 instance', code: 'az vmss create -g rg-vm --name vmss-web --image Ubuntu2204 \\\n  --instance-count 2 --vm-sku Standard_B1s --orchestration-mode Uniform \\\n  --admin-username azureuser --generate-ssh-keys' }],
            expect: 'VMSS + LB + 2 VM con xuất hiện.',
            cmds: [{ label: 'Xem instance', code: 'az vmss list-instances -g rg-vm --name vmss-web --query "[].name" -o tsv' }],
        },
        {
            t: 'Scale tay', time: '5 phút',
            cmds: [{ label: 'Lên 4', code: 'az vmss scale -g rg-vm --name vmss-web --new-capacity 4' }],
            expect: 'VM mới tự tạo, tên vmssweb000004...',
        },
        {
            t: 'Autoscale theo CPU', time: '15 phút',
            do: [
                'Tạo autoscale: min 2 max 6, rule CPU > 70% +2, < 30% -1.',
                'SSH vào 1 instance chạy stress đốt CPU.',
                'Chờ 10–15 phút → thấy instance tăng.',
            ],
            cmds: [
                { label: 'Rule scale out', code: 'VMSS=$(az vmss show -g rg-vm -n vmss-web --query id -o tsv)\naz monitor autoscale create -g rg-vm --name as-web \\\n  --resource $VMSS --min-count 2 --max-count 6 --count 2\naz monitor autoscale rule create -g rg-vm --autoscale-name as-web \\\n  --condition "Percentage CPU > 70 avg 10m" --scale out 2' },
                { label: 'Đốt CPU (trong VM)', code: 'sudo apt-get install -y stress-ng && stress-ng --cpu 2 --timeout 600s' },
            ],
            expect: 'Insights → Autoscale history ghi "Increased ... by 2".',
            warn: 'Cần NSG cho phép SSH vào instance — VMSS mặc định không mở port, dùng bastion hoặc LB.',
        },
    ],
    checklist: ['VMSS tạo đàn VM.', 'Scale tay ra thêm.', 'Autoscale tự tăng khi CPU cao.'],
    cleanup: ['<code>az vmss delete -g rg-vm --name vmss-web</code> — xoá cả đàn. Xong tắt stress.'],
};

window.LABS[33] = {
    title: 'Run Command, resize và Custom Script',
    intro: 'Mục tiêu: quản trị VM khi KHÔNG mở port, đổi size, bootstrap bằng extension.',
    prereq: ['1 VM Linux (vm1 ngày 30).'],
    tasks: [
        {
            t: 'Chặn hết port rồi vẫn chạy lệnh', time: '10 phút',
            do: [
                'Gán NSG deny-all inbound cho VM (xoá rule SSH).',
                'SSH thất bại → dùng Run Command.',
            ],
            cmds: [
                { label: 'Đóng port', code: 'az network nsg rule create -g rg-vm --nsg-name vm1NSG \\\n  --name deny-all-in --priority 110 --direction Inbound --access Deny' },
                { label: 'Run Command (không cần SSH)', code: 'az vm run-command invoke -g rg-vm -n vm1 \\\n  --command-id RunShellScript --scripts "df -h && uptime && hostname"' },
            ],
            expect: 'SSH fail nhưng Run Command vẫn trả output — vì đi qua Azure agent, không cần port mở.',
        },
        {
            t: 'Resize VM', time: '8 phút',
            cmds: [{ label: 'Đổi size', code: 'az vm deallocate -g rg-vm -n vm1\naz vm resize -g rg-vm -n vm1 --size Standard_D2s_v3\naz vm start -g rg-vm -n vm1' }],
            expect: 'Size mới áp dụng. Có size phải deallocate trước (khác cluster).',
        },
        {
            t: 'Custom Script Extension cài nginx', time: '10 phút',
            do: ['Mở lại port 80 → chạy extension cài nginx → curl IP công khai.'],
            cmds: [{ label: 'Extension', code: 'az vm extension set -g rg-vm --vm-name vm1 --name CustomScript \\\n  --publisher Microsoft.Azure.Extensions \\\n  --settings \'{"commandToExecute":"apt-get update && apt-get install -y nginx"}\'' }],
            expect: 'curl http://<public-ip> ra trang chào nginx.',
        },
    ],
    checklist: ['Run Command hoạt động khi không có SSH.', 'Resize xong chạy lại.', 'Extension cài app từ xa.'],
    cleanup: ['<code>az vm deallocate -g rg-vm -n vm1</code>.'],
};

window.LABS[34] = {
    title: 'Quiz Compute + tổng dọn',
    intro: 'Làm quiz rồi DỌN TOÀN BỘ tài nguyên Compute đã dựng từ ngày 30 — bài tập về nhà quan trọng để không cháy credit.',
    tasks: [
        { t: 'Quiz trên web', time: '10 phút', do: ['5 câu: Complete mode, SLA 99.99%, temp disk, autoscale, encryption at host.'], expect: '≥4/5.' },
        {
            t: 'Dọn sạch rg-vm', time: '8 phút',
            do: ['Liệt kê mọi thứ còn lại → xoá RG (kéo theo VM, disk, NIC, NSG, VNet, IP).'],
            cmds: [
                { label: 'Kiểm tra trước khi xoá', code: 'az resource list -g rg-vm --query "[].{loai:type, ten:name}" -o table' },
                { label: 'Xoá cả nhóm', code: 'az group delete -n rg-vm --yes --no-wait' },
            ],
            expect: '5–10 phút sau RG biến mất, Cost management không còn ghi nhận compute.',
            warn: 'Disk còn lại là nguồn tốn tiền lớn nhất sau lab — xoá RG là cách dọn sạch nhất.',
        },
    ],
    checklist: ['Quiz ≥4/5.', 'az group list không còn rg-vm, rg-deploy.', 'Kiểm tra Cost Management thấy chi phí về gần 0.'],
    cleanup: ['Xoá luôn rg-deploy, rg-st (nếu chưa), rg-pol, rg-lock, rg-cost, rg-mix còn sót.'],
};

window.LABS[35] = {
    title: 'Từ code tới container chạy trên ACI',
    intro: 'Mục tiêu: build image bằng ACR Tasks (không cần Docker local), chạy bằng ACI, xem log.',
    tasks: [
        {
            t: 'Tạo ACR + source app', time: '10 phút',
            do: ['Cloud Shell tạo thư mục, viết Dockerfile + index.html đơn giản.'],
            cmds: [
                { label: 'Tạo ACR', code: 'az group create -n rg-aci -l southeastasia\naz acr create -g rg-aci --name acrcontoso104 --sku Basic' },
                { label: 'Dockerfile mẫu', code: 'mkdir -p app && cd app && cat > Dockerfile <<EOF\nFROM nginx:alpine\nCOPY index.html /usr/share/nginx/html/index.html\nEOF\necho "<h1>Xin chao AZ-104</h1>" > index.html' },
            ],
            expect: 'Có ACR + thư mục app.',
        },
        {
            t: 'Build trên cloud', time: '10 phút',
            cmds: [{ label: 'ACR Tasks build', code: 'az acr build --registry acrcontoso104 --image web:v1 app' }],
            expect: 'Log build chạy trên cloud, image web:v1 lên registry.',
            warn: 'Không cần Docker trên máy — đó là điểm hay của ACR Tasks.',
        },
        {
            t: 'Chạy ACI', time: '8 phút',
            cmds: [
                { label: 'Lấy credential', code: 'ACR_PWD=$(az acr credential show --name acrcontoso104 --query passwords[0].value -o tsv)' },
                { label: 'Tạo container group', code: 'az container create -g rg-aci --name web-aci \\\n  --image acrcontoso104.azurecr.io/web:v1 --os-type Linux \\\n  --cpu 1 --memory 1 --ports 80 --ip-address public \\\n  --registry-login-server acrcontoso104.azurecr.io \\\n  --registry-username acrcontoso104 --registry-password $ACR_PWD' },
            ],
            expect: 'State Running, có IP công khai.',
            cmds: [{ label: 'Mở web + log', code: 'az container show -g rg-aci -n web-aci --query ipAddress.ip -o tsv\ncurl http://<IP>\naz container logs -g rg-aci -n web-aci' }],
        },
        {
            t: 'Job một lần', time: '6 phút',
            do: ['Tạo ACI khác với --restart-policy Never chạy lệnh in ra rồi dừng.'],
            cmds: [{ label: 'Restart policy Never', code: 'az container create -g rg-aci --name job-1 \\\n  --image mcr.microsoft.com/azure-cli --restart-policy Never \\\n  --command-line "az --version"' }],
            expect: 'Chạy xong → state Terminated, không tính tiền tiếp.',
        },
    ],
    checklist: ['Build không cần Docker local.', 'ACI chạy web public.', 'Job Never tự dừng.'],
    cleanup: ['<code>az group delete -n rg-aci --yes --no-wait</code>.'],
};

window.LABS[36] = {
    title: 'Container Apps scale-to-zero & canary',
    intro: 'Mục tiêu: API chạy, tự về 0 khi vắng khách, deploy v2 và chia traffic 90/10.',
    prereq: ['ACR có image web:v1 (làm lại từ ngày 35 nếu đã xoá).'],
    tasks: [
        {
            t: 'Tạo environment + app', time: '12 phút',
            do: ['Container Apps → tạo Environment (Consumption) → tạo app từ image ACR, ingress External, target port 80.'],
            cmds: [{ label: 'CLI', code: 'az containerapp env create -g rg-aca --name env-104 --location southeastasia\naz containerapp create -g rg-aca --name api-web \\\n  --environment env-104 --image acrcontoso104.azurecr.io/web:v1 \\\n  --target-port 80 --ingress external --min-replicas 0 --max-replicas 5 \\\n  --registry-server acrcontoso104.azurecr.io --registry-username acrcontoso104 \\\n  --registry-password $ACR_PWD' }],
            expect: 'App có FQDN, truy cập được.',
        },
        {
            t: 'Thấy scale-to-zero', time: '10 phút',
            do: ['Để yên 10–15 phút → mở app → Application topology/Replicas = 0. Gửi request → cold start rồi phục vụ.'],
            expect: 'Replicas 0 = không tốn tiền. Request đầu chậm hơn (cold start).',
        },
        {
            t: 'Deploy v2 + canary', time: '12 phút',
            do: [
                'Build image v2 (sửa index.html) → push.',
                'Update app → revision mới.',
                'Ingress traffic: v1=90, v2=10 → gọi 20 lần đếm tỉ lệ.',
                'Ổn → đẩy 100% v2.',
            ],
            cmds: [
                { label: 'Build v2', code: 'cd app && echo "<h1>Ban v2</h1>" > index.html && cd ..\naz acr build --registry acrcontoso104 --image web:v2 app' },
                { label: 'Xem revision', code: 'az containerapp revision list -g rg-aca --name api-web \\\n  --query "[].name" -o tsv' },
                { label: 'Chia traffic', code: 'az containerapp ingress traffic set -g rg-aca --name api-web \\\n  --revision-weight <rev-v1>=90 <rev-v2>=10' },
            ],
            expect: 'Khoảng 10% request trả nội dung v2.',
        },
    ],
    checklist: ['App về 0 khi không tải.', 'Revision mới = snapshot bất biến.', 'Chia traffic canary hoạt động.'],
    cleanup: ['<code>az containerapp delete -g rg-aca -n api-web</code> rồi xoá rg-aca.'],
};

window.LABS[37] = {
    title: 'App Service: plan, scale và nhiều app chung plan',
    intro: 'Mục tiêu: dựng web app, thấy quan hệ app ↔ plan, scale out.',
    tasks: [
        {
            t: 'Tạo plan + app', time: '10 phút',
            cmds: [{ label: 'Plan S1 Linux + Node app', code: 'az group create -n rg-app -l southeastasia\naz appservice plan create -g rg-app --name plan-104 --sku S1 --is-linux\naz webapp create -g rg-app --name webaz104demo --plan plan-104 --runtime "NODE:20-lts"' }],
            expect: 'URL webaz104demo.azurewebsites.net chạy trang mặc định.',
            warn: 'Tên app phải duy nhất toàn cầu — thêm hậu tố nếu trùng.',
        },
        {
            t: 'Deploy code zip', time: '8 phút',
            do: ['Tạo app Node nhỏ (server.js) → zip → deploy.'],
            cmds: [{ label: 'Deploy', code: 'cd app && zip -r ../app.zip . && cd ..\naz webapp deploy -g rg-app --name webaz104demo --src-path app.zip --type zip' }],
            expect: 'Trang của bạn hiển thị sau ~30s.',
        },
        {
            t: 'Thêm app thứ 2 cùng plan', time: '6 phút',
            cmds: [{ label: 'App 2 chung plan', code: 'az webapp create -g rg-app --name webaz104demo2 --plan plan-104 --runtime "NODE:20-lts"' }],
            expect: 'App 2 chạy mà CHI PHÍ PLAN KHÔNG TĂNG — dùng chung worker.',
        },
        {
            t: 'Scale out 3 worker', time: '6 phút',
            cmds: [{ label: 'Thêm worker', code: 'az appservice plan update -g rg-app --name plan-104 --number-of-workers 3' }],
            expect: 'CẢ 2 app cùng có 3 instance (scale ở cấp plan).',
        },
    ],
    checklist: ['2 app chung 1 plan.', 'Scale out tính theo plan.', 'S1 có slot + autoscale (sẽ test ngày 38).'],
    cleanup: ['Giữ rg-app cho ngày 38, 39.'],
};

window.LABS[38] = {
    title: 'Deployment slot, sticky setting và swap',
    intro: 'Mục tiêu: chứng minh swap đổi routing chứ không copy code, và setting đánh dấu slot thì Ở LẠI.',
    prereq: ['webaz104demo từ ngày 37.'],
    tasks: [
        {
            t: 'Tạo slot staging', time: '6 phút',
            cmds: [{ label: 'Slot', code: 'az webapp deployment slot create -g rg-app --name webaz104demo --slot staging' }],
            expect: 'URL webaz104demo-staging.azurewebsites.net.',
        },
        {
            t: 'Đặt setting khác nhau', time: '8 phút',
            do: [
                'Production: app setting MAU=xanh, đánh dấu slot setting (sticky).',
                'Staging: MAU=do, cũng sticky.',
            ],
            cmds: [{ label: 'Sticky setting', code: 'az webapp config appsettings set -g rg-app --name webaz104demo \\\n  --slot production --settings MAU=xanh --slot-settings MAU\naz webapp config appsettings set -g rg-app --name webaz104demo \\\n  --slot staging --settings MAU=do --slot-settings MAU' }],
            expect: '2 slot có giá trị khác nhau.',
        },
        {
            t: 'Swap và quan sát', time: '8 phút',
            do: ['Ghi MAU hiện tại của production → swap → kiểm tra MAU.'],
            cmds: [{ label: 'Swap', code: 'az webapp deployment slot swap -g rg-app --name webaz104demo \\\n  --slot staging --target-slot production' }],
            expect: 'MAU production VẪN = xanh (sticky ở lại), nhưng code/nội dung đã là bản staging.',
            warn: 'Đây chính là cơ chế cho phép staging trỏ DB test, prod trỏ DB prod mà swap code an toàn.',
        },
        {
            t: 'Rollback', time: '4 phút',
            do: ['Swap lại lần nữa → về bản cũ tức thì.'],
            expect: 'Rollback không cần redeploy.',
        },
    ],
    checklist: ['Swap = đổi routing.', 'Slot setting không swap.', 'Rollback bằng swap ngược.'],
    cleanup: ['Giữ app cho ngày 39.'],
};

window.LABS[39] = {
    title: 'HTTPS, backup và VNet integration',
    intro: 'Mục tiêu: siết HTTPS/TLS, cấu hình backup vào storage, bật VNet integration.',
    prereq: ['webaz104demo + 1 storage account (làm lại nhanh).'],
    tasks: [
        {
            t: 'HTTPS only + TLS 1.2', time: '5 phút',
            cmds: [{ label: 'Siết', code: 'az webapp update -g rg-app --name webaz104demo --https-only true\naz webapp config set -g rg-app --name webaz104demo --min-tls-version 1.2' }],
            expect: 'Gõ http:// → tự redirect https://.',
        },
        {
            t: 'Backup vào storage', time: '12 phút',
            do: [
                'Tạo storage + container backup + SAS URL.',
                'Cấu hình backup tự động hằng ngày, giữ 30 ngày.',
                'Chạy backup ngay.',
            ],
            cmds: [
                { label: 'Storage + SAS', code: 'az storage account create -n staz104bkp -g rg-app -l southeastasia --sku Standard_LRS\naz storage container create -n backup --account-name staz104bkp\nSAS=$(az storage account generate-sas --account-name staz104bkp \\\n  --permissions rwdlac --services b --resource-types sco \\\n  --expiry 2027-01-01 -o tsv)' },
                { label: 'Cấu hình + chạy backup', code: 'az webapp config backup update -g rg-app --webapp-name webaz104demo \\\n  --container-url "https://staz104bkp.blob.core.windows.net/backup?$SAS" \\\n  --frequency 1d --retain-one true --retention 30\naz webapp config backup create -g rg-app --webapp-name webaz104demo \\\n  --backup-name thu-1' },
            ],
            expect: 'Blob container backup chứa zip backup.',
        },
        {
            t: 'Restore vào app/slot khác', time: '8 phút',
            do: ['Backup → Restore → chọn đích khác → xác nhận nội dung về đúng.'],
            expect: 'Clone môi trường từ backup.',
        },
        {
            t: 'VNet integration', time: '10 phút',
            do: ['Tạo VNet + subnet có delegation Microsoft.Web/hosting → app → Networking → VNet Integration → Add.'],
            cmds: [{ label: 'Subnet delegation', code: 'az network vnet create -g rg-app -n vnet-app --address-prefix 10.2.0.0/16 \\\n  --subnet-name subnet-int --subnet-prefix 10.2.1.0/24 \\\n  --nat-gateway-managed-ip-address-config-count 0\naz network vnet subnet update -g rg-app --vnet-name vnet-app -n subnet-int \\\n  --delegations Microsoft.Web/hosting' }],
            expect: 'App có đường OUTBOUND vào VNet.',
            warn: 'Đây là outbound (app gọi vào VNet). Private endpoint là inbound — ngược lại.',
        },
    ],
    checklist: ['HTTPS forced, TLS min 1.2.', 'Backup chạy và restore được.', 'VNet integration = outbound.'],
    cleanup: ['<code>az group delete -n rg-app --yes --no-wait</code>.'],
};

window.LABS[40] = {
    title: 'Quiz Containers & App Service + dọn',
    intro: 'Làm quiz rồi dọn sạch Compute giai đoạn B. Nếu chưa vững, chạy lại 1 phút mỗi dịch vụ.',
    tasks: [
        { t: 'Quiz trên web', time: '10 phút', do: ['5 câu: ACI, scale-to-zero, tier slot, sticky, outbound.'], expect: '≥4/5.' },
        {
            t: 'Flash-lab so sánh nhanh', time: '15 phút',
            do: ['Tạo ACI 1 lệnh → Container Apps 1 env → App Service 1 plan+app → ghi lại cảm nhận tốc độ/giá.'],
            expect: 'ACI nhanh nhất cho 1 container; ACA cho scale thông minh; App Service cho web chuẩn.',
        },
        {
            t: 'Dọn toàn bộ', time: '8 phút',
            cmds: [{ label: 'Xoá các RG Compute', code: 'for g in rg-aci rg-aca rg-app rg-vm rg-deploy; do \\\n  [ "$(az group exists -n $g)" = "true" ] && az group delete -n $g --yes --no-wait\ndone' }],
            expect: 'Sạch tài nguyên compute.',
        },
    ],
    checklist: ['Quiz ≥4/5.', 'Không còn RG compute nào (trừ cái bạn chủ đích giữ).', 'Chi phí dự kiến gần 0.'],
    cleanup: ['Kiểm tra lần cuối: <code>az resource list --query "[].{loai:type,ten:name}" -o table</code>.'],
};

window.LABS[41] = {
    title: 'Lab tổng hợp Compute: dựng Contoso Shop',
    intro: 'Bài kiểm tra cuối giai đoạn. Dựng hệ 4 thành phần và <b>giải thích được vì sao chọn</b> từng dịch vụ — đây đúng dạng case study.',
    tasks: [
        {
            t: 'Web storefront — App Service', time: '12 phút',
            do: ['Plan S1, app Node, tạo slot staging, bật HTTPS only, autoscale 2–5.'],
            expect: 'Web chạy, swap được, tự scale.',
        },
        {
            t: 'API — Container Apps', time: '15 phút',
            do: ['Environment + app từ image ACR, ingress Internal, min 0 max 10, scale rule HTTP concurrency 50.'],
            expect: 'API scale to zero ban đêm, chỉ web gọi được (internal).',
        },
        {
            t: 'Job resize ảnh — ACI', time: '10 phút',
            do: ['ACI restart-policy Never chạy script giả lập resize, trigger bằng tay.'],
            expect: 'Chạy xong tự Terminated, không tính tiền tiếp.',
        },
        {
            t: 'Image — ACR', time: '5 phút',
            do: ['Toàn bộ image chứa trong ACR Basic, app kéo bằng managed identity/admin.'],
            expect: 'One registry for all.',
        },
        {
            t: 'Viết bảng "vì sao chọn"', time: '10 phút',
            do: ['Với mỗi thành phần, ghi 2–3 câu: nhu cầu → dịch vụ → lý do loại các phương án khác.'],
            expect: 'Đây chính là kỹ năng case study: chọn đúng, giải thích được.',
            warn: 'Đừng chọn AKS cho 1 API nhỏ — over-engineering là đáp án sai trong đề.',
        },
    ],
    checklist: ['4 thành phần chạy và nối đúng chiều network.', 'API về 0 khi không tải.', 'Bảng "vì sao chọn" tự viết không nhìn tài liệu.', 'Ước lượng được chi phí tương đối.'],
    cleanup: ['Xoá toàn bộ RG dựng trong lab này.', '<code>az group list --query "[].name" -o tsv</code> để xác nhận.'],
};