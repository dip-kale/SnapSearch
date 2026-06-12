import { useState } from "react";
import axios from "axios";

export default function Search() {
  const [file, setFile] = useState(null);
  const [products, setProducts] = useState([]);
  const [image, setImage] = useState("");

  const handleUpload = async () => {
    if (!file) {
      alert("Select file first");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const res = await axios.post(
      "http://127.0.0.1:8000/scan",
      formData
    );

    setProducts(res.data.products);
    setImage(res.data.uploaded_image);
  };

  return (
    <div style={{ padding: "20px" }}>

      <h2>Upload Image</h2>

      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <br /><br />

      <button onClick={handleUpload}>
        Upload & Search
      </button>

      {/* Uploaded Image */}
      {image && (
        <div style={{ marginTop: "20px" }}>
          <h3>Uploaded Image</h3>
          <img src={image} width="200" alt="" />
        </div>
      )}

      {/* PRODUCTS GRID */}
      <h2 style={{ marginTop: "30px" }}>Results</h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "20px",
          marginTop: "20px"
        }}
      >
        {products.map((item, i) => (
          <div
            key={i}
            onClick={() => window.open(item.link, "_blank")}
            style={{
              border: "1px solid #ddd",
              padding: "10px",
              borderRadius: "10px",
              cursor: "pointer",
              transition: "0.3s"
            }}
          >
            <img
              src={item.thumbnail}
              alt=""
              style={{ width: "100%", borderRadius: "8px" }}
            />

            <p style={{ fontWeight: "bold", marginTop: "10px" }}>
              {item.title}
            </p>

            <p style={{ color: "green", fontWeight: "bold" }}>
              {item.price}
            </p>
          </div>
        ))}
      </div>

    </div>
  );
}