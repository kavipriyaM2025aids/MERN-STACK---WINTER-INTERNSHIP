import React, { useState, useEffect } from 'react';

function CallApi() {

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [userId, setUserId] = useState(1);

  const [postData, setPostData] = useState(null);
  const [responseData, setResponseData] = useState(null);

  useEffect(() => {

    if (postData === null) {
      return;
    }

    fetch('https://jsonplaceholder.typicode.com/posts', {
      method: 'POST',
      body: JSON.stringify({
        title: postData.title,
        body: postData.body,
        userId: postData.userId,
      }),
      headers: {
        'Content-type': 'application/json; charset=UTF-8',
      },
    })
      .then(response => response.json())
      .then(json => {
        console.log(json);
        setResponseData(json);
      })
      .catch(error => console.log(error));

  }, [postData]);

  const handleSubmit = (e) => {
    e.preventDefault();

    setResponseData(null);

    setPostData({
      title: title,
      body: body,
      userId: Number(userId),
    });
  };

  return (
    <div>
      <h1>Create Post</h1>

      <form onSubmit={handleSubmit}>

        <label>Title:</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter title"
          required
        />

        <br /><br />

        <label>Body:</label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Enter body"
          required
        />

        <br /><br />

        <label>User ID:</label>
        <input
          type="number"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          required
        />

        <br /><br />

        <button type="submit">Create Post</button>

      </form>

      {responseData && (
        <div>
          <h2>API Response</h2>
          <pre>{JSON.stringify(responseData, null, 2)}</pre>
        </div>
      )}

    </div>
  );
}

export default CallApi;