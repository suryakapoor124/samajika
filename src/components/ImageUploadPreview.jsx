import React, { useState, useRef } from "react";

export const ImageUploadPreview = ({ onImageSelect, image, onImageRemove }) => {
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageSelect({
          file,
          preview: reader.result,
        });
      };
      reader.readAsDataURL(file);
    } else {
      alert("Please select a valid image file");
    }
  };

  const handleRemove = () => {
    onImageRemove();
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  if (image?.preview) {
    return (
      <div className="image-preview">
        <div className="image-preview-wrapper">
          <img src={image.preview} alt="Preview" />
        </div>
        <button
          type="button"
          className="image-remove-button"
          onClick={handleRemove}
          title="Remove image"
        >
          ✕
        </button>
      </div>
    );
  }

  return (
    <div
      className={`image-upload-container ${dragActive ? "drag-active" : ""}`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          handleClick();
        }
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="image-upload-input"
        onChange={handleChange}
        aria-label="Upload image"
      />
      <label className="image-upload-label">
        <span className="image-upload-icon">📸</span>
        <span className="image-upload-text">Add a Photo</span>
        <span className="image-upload-subtext">
          Drag and drop or click to select
        </span>
      </label>
    </div>
  );
};
