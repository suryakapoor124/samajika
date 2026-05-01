import React, { useState, useRef } from "react";

export const ImageCropper = ({ onImageSelected, onCancel }) => {
  const [image, setImage] = useState(null);
  const [scale, setScale] = useState(1);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setImage(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCrop = async () => {
    if (!image || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      // Reduce dimensions drastically for very fast uploads
      canvas.width = 500;
      canvas.height = 500;

      // Apply scale to crop size (scale > 1 means smaller crop area = zoomed in)
      const size = Math.min(img.width, img.height) / scale;
      const x = (img.width - size) / 2;
      const y = (img.height - size) / 2;

      ctx.drawImage(img, x, y, size, size, 0, 0, 500, 500);

      // Use data URL (base64) instead of Blob to prevent upload hangs
      const dataUrl = canvas.toDataURL("image/jpeg", 0.5);
      onImageSelected(dataUrl);
    };

    img.src = image;
  };

  return (
    <div
      style={{
        padding: "20px",
        backgroundColor: "#f3f4f6",
        borderRadius: "8px",
        marginBottom: "20px",
      }}
    >
      {!image ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: "2px dashed #22c55e",
            borderRadius: "8px",
            padding: "40px",
            textAlign: "center",
            cursor: "pointer",
            backgroundColor: "#f0fdf4",
            transition: "all 0.3s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "#dcfce7";
            e.currentTarget.style.borderColor = "#16a34a";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "#f0fdf4";
            e.currentTarget.style.borderColor = "#22c55e";
          }}
        >
          <p
            style={{
              fontSize: "18px",
              fontWeight: "600",
              color: "#22c55e",
              margin: "0 0 10px",
            }}
          >
            📸 Upload Image
          </p>
          <p style={{ color: "#666", margin: "0", fontSize: "14px" }}>
            Click to browse or drag and drop (1:1 ratio recommended)
          </p>
        </div>
      ) : (
        <div>
          <div style={{ marginBottom: "20px", textAlign: "center" }}>
            <div
              style={{
                width: "100%",
                height: "300px",
                overflow: "hidden",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "#000",
                borderRadius: "8px",
                marginBottom: "15px",
              }}
            >
              <img
                src={image}
                alt="Preview"
                style={{
                  maxWidth: "100%",
                  maxHeight: "100%",
                  transform: `scale(${scale})`,
                  transition: "transform 0.1s ease-out",
                  objectFit: "contain",
                }}
              />
            </div>
            <div style={{ marginBottom: "15px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  color: "#666",
                  fontSize: "14px",
                }}
              >
                Scale: {scale.toFixed(1)}x
              </label>
              <input
                type="range"
                min="1"
                max="3"
                step="0.1"
                value={scale}
                onChange={(e) => setScale(parseFloat(e.target.value))}
                style={{ width: "100%" }}
              />
            </div>
          </div>
          <div
            style={{ display: "flex", gap: "10px", justifyContent: "center" }}
          >
            <button
              onClick={handleCrop}
              style={{
                padding: "10px 20px",
                backgroundColor: "#22c55e",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "600",
                fontSize: "14px",
              }}
            >
              ✓ Crop & Use
            </button>
            <button
              onClick={() => {
                setImage(null);
                onCancel?.();
              }}
              style={{
                padding: "10px 20px",
                backgroundColor: "#e5e7eb",
                color: "#374151",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "600",
                fontSize: "14px",
              }}
            >
              ✕ Cancel
            </button>
          </div>
        </div>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        style={{ display: "none" }}
      />
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};
