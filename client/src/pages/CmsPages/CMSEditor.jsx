import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import axios from 'axios';

const CMSEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');

  useEffect(() => {
    axios.post('/cms/view_page_by_id', { id })
      .then(res => {
        setCode(res.data.result.content);
        setTitle(res.data.result.title);
      })
      .catch(err => console.error(err));
  }, [id]);

  const handleSave = () => {
    axios.post('/cms/update_page', { id, content: code })
      .then(() => {
        alert('Page updated successfully!');
        navigate('/');
      })
      .catch(err => console.error(err));
  };

  return (
    <div>
      <h2>Editing: {title}</h2>
      <Editor
        height="60vh"
        language="html"
        value={code}
        onChange={(value) => setCode(value)}
        theme="vs-dark"
      />
      <button onClick={handleSave}>💾 Save</button>
    </div>
  );
};

export default CMSEditor;
