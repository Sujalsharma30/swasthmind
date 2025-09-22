// Simple test script for authentication endpoints
import fetch from 'node-fetch';

const API_BASE = 'http://localhost:5000';

const api = async (path, options = {}) => {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  return res;
};

async function testAuth() {
  console.log('🚀 Testing Authentication System\n');

  try {
    // Test 1: Create guest session
    console.log('1. Testing guest session creation...');
    const guestRes = await api('/auth/guest', {
      method: 'POST',
      body: JSON.stringify({ preferences: { language: 'en', theme: 'light' } })
    });
    
    if (guestRes.ok) {
      const guestData = await guestRes.json();
      console.log('✅ Guest session created:', guestData.user.id);
      
      // Extract cookies for subsequent requests
      const cookies = guestRes.headers.get('set-cookie');
      console.log('🍪 Cookies received:', cookies ? 'Yes' : 'No');
    } else {
      console.log('❌ Guest session failed:', await guestRes.text());
    }

    // Test 2: Test signup with validation errors
    console.log('\n2. Testing signup validation...');
    const signupFailRes = await api('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ fullName: 'Jo', email: 'invalid-email', password: '123' })
    });
    
    if (!signupFailRes.ok) {
      const errorData = await signupFailRes.json();
      console.log('✅ Validation working:', errorData.message);
    }

    // Test 3: Test successful signup
    console.log('\n3. Testing successful signup...');
    const signupRes = await api('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ 
        fullName: 'John Doe', 
        email: 'john.doe@test.com', 
        password: 'password123' 
      })
    });
    
    if (signupRes.ok) {
      const userData = await signupRes.json();
      console.log('✅ Signup successful:', userData.user.name);
    } else {
      const error = await signupRes.json();
      console.log('⚠️  Signup result:', error.message);
    }

    // Test 4: Test login
    console.log('\n4. Testing login...');
    const loginRes = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ 
        email: 'john.doe@test.com', 
        password: 'password123' 
      })
    });
    
    if (loginRes.ok) {
      const loginData = await loginRes.json();
      console.log('✅ Login successful:', loginData.user.name);
    } else {
      const error = await loginRes.json();
      console.log('❌ Login failed:', error.message);
    }

    console.log('\n🎉 Authentication system test completed!');

  } catch (error) {
    console.error('❌ Test error:', error.message);
  }
}

// Run the test
testAuth();
