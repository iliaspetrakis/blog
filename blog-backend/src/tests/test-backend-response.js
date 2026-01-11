const axios = require('axios');

async function testBackend() {
  try {
    // 1. Login to get token
    const loginRes = await axios.post('http://localhost:3000/api/users/login', {
      username: 'admin',
      password: 'admin123'
    });
    
    const token = loginRes.data.token;
    console.log(' Logged in, token:', token.substring(0, 20) + '...');
    
    // 2. Get posts
    const postsRes = await axios.get('http://localhost:3000/api/posts', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('\n BACKEND RESPONSE STRUCTURE:');
    console.log('Status:', postsRes.status);
    console.log('Number of posts:', postsRes.data.length);
    
    if (postsRes.data.length > 0) {
      const firstPost = postsRes.data[0];
      console.log('\n FIRST POST ANALYSIS:');
      console.log('Keys:', Object.keys(firstPost));
      console.log('Has "id" property?', firstPost.hasOwnProperty('id'));
      console.log('Has "_id" property?', firstPost.hasOwnProperty('_id'));
      console.log('Author type:', typeof firstPost.author);
      console.log('Author:', firstPost.author);
      
      // Check what Angular expects
      console.log('\n WHAT ANGULAR EXPECTS:');
      console.log('- id: string (REQUIRED)');
      console.log('- author: object with {id, username, isAdmin}');
      console.log('- image/video: string or null (not undefined)');
    }
    
    // 3. Test debug endpoint
    const debugRes = await axios.get('http://localhost:3000/api/posts/debug/format', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('\n DEBUG ENDPOINT:');
    console.log(JSON.stringify(debugRes.data, null, 2));
    
  } catch (error) {
    console.error(' Error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
  }
}

testBackend();