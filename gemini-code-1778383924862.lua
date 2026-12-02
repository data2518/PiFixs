local player = game.Players.LocalPlayer
local runService = game:GetService("RunService")

-- 1. สร้าง UI แสดงเวลาแบบ Minimalist
local screenGui = Instance.new("ScreenGui")
screenGui.Name = "ObbyTimerGui"
screenGui.Parent = player:WaitForChild("PlayerGui")

local timeLabel = Instance.new("TextLabel")
timeLabel.Size = UDim2.new(0, 250, 0, 50)
timeLabel.Position = UDim2.new(0.5, -125, 0, 20)
timeLabel.BackgroundColor3 = Color3.fromRGB(20, 20, 20)
timeLabel.BackgroundTransparency = 0.5
timeLabel.TextColor3 = Color3.fromRGB(255, 255, 255)
timeLabel.Font = Enum.Font.RobotoMono -- ฟอนต์แนวเทคนิค
timeLabel.TextSize = 20
timeLabel.Parent = screenGui

-- 2. ระบบนับเวลา
local startTime = os.clock()

runService.RenderStepped:Connect(function()
	local currentTime = os.clock() - startTime
	timeLabel.Text = string.format("ELAPSED TIME: %.2f s", currentTime)
end)
