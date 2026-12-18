$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$url = (Read-Host 'Analytics URL').Trim().TrimEnd('/')
if ($url -notmatch '^https://script\.google\.com/macros/s/[A-Za-z0-9_-]+/exec$') {
    throw 'Expected the deployed Google Apps Script HTTPS URL'
}
$secret = Read-Host 'Private read token' -AsSecureString
$credential = New-Object System.Management.Automation.PSCredential('reader', $secret)
$icon = New-Object System.Windows.Forms.NotifyIcon
$icon.Icon = [Drawing.SystemIcons]::Information
$icon.Text = 'Tom Saville - Connecting'
$menu = New-Object System.Windows.Forms.ContextMenuStrip
$icon.ContextMenuStrip = $menu
$icon.Visible = $true
$timer = New-Object System.Windows.Forms.Timer
$timer.Interval = 30000

function Update-PortfolioStats {
    $lines = @()
    try {
        $body = @{token=$credential.GetNetworkCredential().Password} | ConvertTo-Json
        $data = Invoke-RestMethod -Uri $url -Method Post -ContentType 'text/plain' -Body $body -TimeoutSec 8
        if ($null -eq $data.today) { throw 'Unavailable' }
        $lines += "Active tabs   $($data.active)"
        $lines += "Views today (UTC)   $($data.today)"
        $lines += "Views over 7 days   $($data.week)"
        foreach ($page in ($data.pages | Select-Object -First 5)) {
            $lines += "$($page.path)   $($page.hits)"
        }
    } catch {
        $lines = @('Offline - check URL and token')
    }
    $icon.Text = "Tom Saville - $($lines[0])"
    $menu.Items.Clear()
    foreach ($line in $lines) {
        [void]$menu.Items.Add([string]$line)
    }
    [void]$menu.Items.Add('-')
    $quit = $menu.Items.Add('Quit')
    $quit.add_Click({ [Windows.Forms.Application]::ExitThread() })
}

try {
    $timer.add_Tick({ if (!$menu.Visible) { Update-PortfolioStats } })
    Update-PortfolioStats
    $timer.Start()
    [Windows.Forms.Application]::Run()
} finally {
    $timer.Dispose()
    $icon.Visible = $false
    $icon.Dispose()
    $menu.Dispose()
    $secret.Dispose()
}
