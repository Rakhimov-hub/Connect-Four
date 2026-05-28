# Скрипт автоматического импорта базы данных Connect 4

Write-Output "====================================================="
Write-Output "Ожидание запуска MySQL в XAMPP на порту 3306..."
Write-Output "Пожалуйста, нажмите 'Start' напротив MySQL в XAMPP Control Panel."
Write-Output "====================================================="

$mysqlRunning = $false
# Ждем до 2 минут (24 попытки по 5 секунд)
for ($i = 1; $i -le 24; $i++) {
    $conn = Test-NetConnection -ComputerName 127.0.0.1 -Port 3306 -WarningAction SilentlyContinue
    if ($conn.TcpTestSucceeded) {
        $mysqlRunning = $true
        break
    }
    Start-Sleep -Seconds 5
}

if (-not $mysqlRunning) {
    Write-Error "Таймаут ожидания. MySQL не был запущен."
    exit
}

Write-Output "MySQL обнаружен! Импортируем базу данных..."

$mysqlPath = "C:\xampp\mysql\bin\mysql.exe"
if (Test-Path $mysqlPath) {
    & $mysqlPath -h 127.0.0.1 -u root -e "source C:\Users\Robo26\.gemini\antigravity\scratch\connect4-arena\connect4_db.sql"
    Write-Output "====================================================="
    Write-Output "База данных connect4_db и таблицы успешно созданы!"
    Write-Output "Пожалуйста, обновите страницу phpMyAdmin."
    Write-Output "====================================================="
} else {
    Write-Error "Не найден mysql.exe в папке C:\xampp\mysql\bin\"
}
