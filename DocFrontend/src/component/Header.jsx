import { Divider, Button } from "antd";
import { LuBell } from "react-icons/lu";
import { useLocation, useNavigate } from "react-router-dom";

function Header() {
    const location = useLocation();
    const navigate = useNavigate();

    const handleBack = () => {
        navigate(-1);
    }

    // check karna ki user kis route par hai
    // const isCourtInfo = location.pathname.startsWith("/court"); // jaise /court/123
    const isAdmin = location.pathname.startsWith("/admin");
    const isOfficer = location.pathname.startsWith("/Officer");
    const isReader = location.pathname.startsWith("/Reader");

    const isCourtInfo = location.pathname.startsWith("/court") || location.pathname.startsWith("/admin/courts");
    const isDocumentDetail = location.pathname.startsWith("/document/") || location.pathname.startsWith("/assignments/");

    const handleLogout = () => {
        // logout ka logic yaha daal (session clear ya token remove)
        const res = fetch("http://localhost:5000/api/auth/logout", {
            method: "POST",
            credentials: "include", // cookie bhejne ke liye
        });
        console.log("Logout API called",res);
        console.log("Logout clicked");
        navigate("/");
    };

    return (
        <>
        <div className="flex items-center justify-between w-full h-20 px-10 shadow-sm">
            <h1 className="text-2xl font-bold">DocSignature</h1>

            <div className="flex items-center gap-2">
            <LuBell size={22} />
            <Divider type="vertical" className="bg-gray-300" />

            {/* Back Button (Court Info page par) */}
            {(isAdmin || isOfficer || isReader) && (
            <Button danger onClick={handleLogout}>
                Logout
            </Button>
            )}

            {(isCourtInfo || isDocumentDetail) && (
            <Button onClick={handleBack}>Back</Button>
            )}
            </div>
        </div>
        <Divider className="my-0" />
        </>
    );
}

export default Header;
