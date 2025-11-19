import React from "react";

function SearchBox({searchTerm,setSearchTerm}) {
  return (
    <div>
        <input
          type="text"
          className="form-control"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
    </div>
  );
}

export default SearchBox;
