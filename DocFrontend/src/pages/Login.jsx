import { Card, Input, Button } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router-dom"; // ✅ import

function Login() {
    const [role, setRole] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const API = "http://localhost:5000/api/auth/login"; // ✅ backend login endpoint

    function changeRole(selectedRole) {
        setRole(selectedRole);
    }

async function handleLogin() {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, pass: password, role }),
    credentials: "include",
  });

  const data = await res.json();
  console.log("Login Response:", data);

  if (data.success) {
    if (data.role === "Admin") {
      navigate("/admin");
    } else if (data.role === "Officer") {
      navigate("/Officer");
    } else if (data.role === "Reader") {
      navigate("/Reader");
    }
  } else {
    alert("Invalid credentials");
  }
}



return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
        <Card className="w-[400px] shadow-xl">
            <h2 className="text-2xl font-semibold text-center mb-6">Login</h2>
            <div className="flex flex-col gap-4">
            <div className="flex flex-col">
                <label className="mb-1 font-medium">Enter Gmail</label>
                <Input
                    placeholder="Enter Gmail"
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}/>
            </div>

            <div className="flex flex-col">
                <label className="mb-1 font-medium">Enter Password</label>
                <Input
                    placeholder="Enter Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}/>
            </div>

            <div className="flex gap-2 mt-2">
                <Button
                    type={role === "Officer" ? "primary" : "default"}
                    onClick={() => changeRole("Officer")}>
                    Officer
                </Button>
                <Button
                    type={role === "Reader" ? "primary" : "default"}
                    onClick={() => changeRole("Reader")}>
                    Reader
                </Button>
                <Button
                    type={role === "Admin" ? "primary" : "default"}
                    onClick={() => changeRole("Admin")}>
                    Admin
                </Button>
            </div>

            <Button type="primary" className="mt-4 w-full" onClick={handleLogin}>
                Login
            </Button>
        </div>
    </Card>
    </div>
);
}

export default Login;
