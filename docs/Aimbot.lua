local Players = game:GetService("Players")
local RunService = game:GetService("RunService")

local player = Players.LocalPlayer
local camera = workspace.CurrentCamera

local AIM_RADIUS = 200
local SMOOTH_FACTOR = 0.1
local aiming = false

local gui = Instance.new("ScreenGui", player:WaitForChild("PlayerGui"))
local fov = Instance.new("Frame", gui)
fov.AnchorPoint = Vector2.new(0.5, 0.5)
fov.Position = UDim2.new(0.5, 0, 0.5, 0)
fov.Size = UDim2.new(0.18, 0, 0.18, 0)
fov.BackgroundTransparency = 1
fov.Visible = false
Instance.new("UICorner", fov)
local stroke = Instance.new("UIStroke", fov)
stroke.Thickness = 3
stroke.Transparency = 0.7

local toggle = Instance.new("TextButton", gui)
toggle.Size = UDim2.new(0, 120, 0, 30)
toggle.Position = UDim2.new(0, 10, 0, 10)
toggle.BackgroundColor3 = Color3.new(0.1, 0.1, 0.1)
toggle.TextColor3 = Color3.new(1, 1, 1)
toggle.Font = Enum.Font.Gotham
toggle.TextSize = 18
toggle.Text = "Aimbot: Off"

toggle.MouseButton1Click:Connect(function()
    aiming = not aiming
    fov.Visible = aiming
    toggle.Text = aiming and "Aimbot: On" or "Aimbot: Off"
end)

local function getTarget()
    local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
    if not root then return end
    local closest, dist = nil, AIM_RADIUS
    for _, m in pairs(workspace:GetDescendants()) do
        if m:IsA("Model") and m:FindFirstChild("Humanoid") and m:FindFirstChild("Head") and m ~= player.Character then
            local d = (m.Head.Position - root.Position).Magnitude
            if d < dist then
                dist = d
                closest = m
            end
        end
    end
    return closest
end

RunService.RenderStepped:Connect(function()
    if not aiming then return end
    local target = getTarget()
    if target then
        local head = target:FindFirstChild("Head")
        if head then
            local cf = CFrame.new(camera.CFrame.Position, head.Position)
            camera.CFrame = camera.CFrame:Lerp(cf, SMOOTH_FACTOR)
        end
    end
end)