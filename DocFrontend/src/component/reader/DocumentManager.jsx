import { useState, useEffect } from "react";
import { Button, message } from "antd";
import CreateRequestModal from "./CreateRequestModal";
import DocumentTable from "./DocumentTable";

function DocumentManager() {
  const [visible, setVisible] = useState(false);
  const [documents, setDocuments] = useState([]);

  // Fetch all requests from backend
  const fetchRequests = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/document", { credentials: "include" });
      const data = await res.json();
      if (data.success) {
        // MongoDB _id ko Table ke key ke liye use karenge
        setDocuments(
          data.data.map((doc) => ({
            key: doc._id,
            title: doc.Doctitle,
            description: doc.Description,
            numDocs: doc.documents?.length || 0,
            rejectedDocs: 0,
            createdAt: doc.createdAt
              ? new Date(doc.createdAt).toISOString().split("T")[0]
              : "-",
            lastActivity: "-",
            status: "Pending",
          }))
        );
      }
    } catch (error) {
      message.error("Failed to fetch requests",error);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Handle Create Request
  const handleCreate = async (values) => {
    try {
      const res = await fetch("http://localhost:5000/api/document", {
        method: "POST",
          credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: values.title,
          description: values.description,
        }),
      });

      const data = await res.json();

      if (data.success) {
        message.success("Request created successfully");
        fetchRequests(); // naya data reload
        setVisible(false);
      } else {
        message.error(data.message);
      }
    } catch (error) {
      message.error("Something went wrong",error);
    }
  };

  return (
    <div className="px-10 py-5">
      {/* Button for opening modal */}
      <Button type="primary" onClick={() => setVisible(true)}>
        Create New Request
      </Button>

      {/* Document Table */}
      <DocumentTable data={documents} />

      {/* Modal for creating request */}
      <CreateRequestModal
        visible={visible}
        onCancel={() => setVisible(false)}
        onCreate={handleCreate}
      />
    </div>
  );
}

export default DocumentManager;
