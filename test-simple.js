import fetch from 'node-fetch';

async function testBasicAuth() {
  console.log('Testing basic server connection...');
  
  try {
    // Test basic server connection
    const res = await fetch('http://localhost:5000/');
    console.log('Server status:', res.status);
    if (res.ok) {
      const text = await res.text();
      console.log('Server response:', text);
      
      // Test guest session creation
      console.log('\nTesting guest session...');
      const guestRes = await fetch('http://localhost:5000/auth/guest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferences: { language: 'en' } })
      });
      
      console.log('Guest response status:', guestRes.status);
      if (guestRes.ok) {
        const guestData = await guestRes.json();
        console.log('Guest data:', guestData);
      } else {
        const error = await guestRes.text();
        console.log('Guest error:', error);
      }
    }
  } catch (error) {
    console.error('Connection error:', error.message);
    console.log('Make sure server is running on port 5000');
  }
}

testBasicAuth();
