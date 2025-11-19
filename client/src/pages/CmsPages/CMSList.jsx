import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const CMSList = () => {
  const [pages, setPages] = useState([]);
  useEffect(() => {
    axios.post('/cms/view_all_pages')
      .then(res => setPages(res.data.result))
      .catch(err => console.error(err));
  }, []);
  return (
    <div>
      <h2>CMS Pages</h2>
      <Link to="/create">➕ Create New Page</Link>
      <ul>
        {pages.map(page => (
          <li key={page.id}>
            <Link to={`/edit/${page.id}`}>{page.title}</Link> ({page.slug})
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CMSList;
