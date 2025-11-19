import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import axios from 'axios';

const CMSCreate = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [code, setCode] = useState('<div>\n  <h1>New Page</h1>\n</div>');

  const handleCreate = () => {
    axios.post('/cms/create_page', { title, slug, content: code })
      .then(() => {
        alert('Page created!');
        navigate('/');
      })
      .catch(err => console.error(err));
  };

  return (
    <div>
      <h2>Create New Page</h2>
      <input
        type="text"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      /><br />
      <input
        type="text"
        placeholder="Slug (e.g., about-us)"
        value={slug}
        onChange={(e) => setSlug(e.target.value)}
      /><br />
      <Editor
        height="50vh"
        language="html"
        value={code}
        onChange={(value) => setCode(value)}
        theme="vs-dark"
      />
      <button onClick={handleCreate}>➕ Create</button>
    </div>
  );
};

export default CMSCreate;
