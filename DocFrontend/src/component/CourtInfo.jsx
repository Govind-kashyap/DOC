import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Card, Spin, Table, Tag } from "antd";
import Header from "./Header";

function CourtInfo() {
    const { id } = useParams();   // URL se court id
    const [court, setCourt] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCourt = async () => {
        try {
            const res = await fetch(`http://localhost:5000/api/admin/court/${id}`,{ credentials: "include" });
            const data = await res.json();
            if (data.success) {
            setCourt(data.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
        };

        fetchCourt();
    }, [id]);

    if (loading)
        return (
        <div className="flex justify-center items-center h-screen">
            <Spin size="large" />
        </div>
        );

    if (!court) return <h2 className="text-center mt-6">Court not found</h2>;

    // Table ke columns
    const columns = [
        {
            title: "Email",
            dataIndex: "email",
            key: "email",
        },
        {
            title: "Role",
            dataIndex: "role",
            key: "role",
            render: (role) =>
                role.toLowerCase() === "reader" ? (
                <Tag color="green">{role}</Tag>
                ) : (
                <Tag color="red">{role}</Tag>
                ),
        },
    ];

    return (
        <>
        <Header />
        <div className="p-6 flex justify-center">
        <div className="w-full max-w-4xl space-y-6 flex flex-col gap-4">

            <Card className="shadow-md rounded-2xl p-4 space-y-4">
                <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-3 gap-4">
                    <p><Tag color="blue">Court Name:</Tag> {court.name}</p>
                    <p><Tag color="blue">Location:</Tag> {court.location}</p>
                    <p><Tag color="green">Total Readers:</Tag> {court.readersCount}</p>
                </div>

                <div className="grid grid-cols-3 gap-4">
                    <p><Tag color="red">Total Officers:</Tag> {court.officersCount}</p>
                    <p><Tag color="blue">Documents Signed:</Tag> {court.signedDocs}</p>
                    <p><Tag color="orange">Documents Not Signed:</Tag> {court.documentsNotSigned}</p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                    <p><Tag color="purple">Description:</Tag> {court.description || "No description available"}</p>
                </div>
                </div>
            </Card>


            <Card className="shadow-xl rounded-2xl p-4">
            <h2 className="text-2xl font-semibold mb-4">Members</h2>
            <Table
                columns={columns}
                dataSource={court.members || []}
                rowKey={(record, i) => i}
                pagination={false}
                bordered
            />
            </Card>
        </div>
        </div>
        </>
    );
}

export default CourtInfo;
