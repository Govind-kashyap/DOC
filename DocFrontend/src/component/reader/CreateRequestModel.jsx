import { Modal, Form, Input, Upload, Button } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import SampleDownload from "./SampleDownload";

function CreateRequestModal({ visible, onCancel, onCreate }) {
  const [form] = Form.useForm();

  return (
    <Modal
      title="Create new request"
      open={visible}
      onCancel={onCancel}
      onOk={() => form.submit()}
      okText="Create"
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={(values) => {
          onCreate(values);
          form.resetFields();
        }}
      >
        <Form.Item
          label="Request Title"
          name="title"
          rules={[{ required: true, message: "Please enter request title" }]}
        >
          <Input placeholder="Enter request title" />
        </Form.Item>

        <Form.Item
          label="Request Description"
          name="description"
          rules={[{ required: true, message: "Please enter request description" }]}
        >
          <Input.TextArea rows={3} placeholder="Enter request description" />
        </Form.Item>

        <Form.Item
          label="Request Template File"
          name="file"
          valuePropName="fileList"
          getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
        >
          <Upload beforeUpload={() => false} maxCount={1}>
            <button className="ant-btn">
              <UploadOutlined /> Upload File
            </button>
          </Upload>
        </Form.Item>


        <p className="text-sm text-gray-600 bg-gray-100 p-2 rounded">
          <strong>Note:</strong> {"{Case id}, {Address}, {Signature}, {Delegation Message}"} placeholders must be present. {"{Court}"} and {"{Reference Number}"} are optional.
        </p>

        <SampleDownload />
      </Form>
    </Modal>
  );
}

export default CreateRequestModal;
