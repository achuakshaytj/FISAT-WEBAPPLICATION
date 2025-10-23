// Simple CORS test script to run in browser console
console.log('🔧 Testing FISAT CORS...');

// Test both endpoints
const testEndpoints = [
  'http://localhost:5001/uploads/linkwee/2025/10/1761126575743_2rer9i_4147-3840x2160-desktop-4k-porsche-wallpaper__1_.jpg',
  'http://localhost:5001/api/file/linkwee/2025/10/1761126575743_2rer9i_4147-3840x2160-desktop-4k-porsche-wallpaper__1_.jpg'
];

testEndpoints.forEach((url, index) => {
  console.log(`\n📡 Testing endpoint ${index + 1}: ${url}`);
  
  // Test with fetch
  fetch(url, { 
    method: 'GET',
    mode: 'cors'
  })
  .then(response => {
    console.log(`✅ Fetch success for endpoint ${index + 1}:`, response.status);
    console.log('Headers:', [...response.headers.entries()]);
  })
  .catch(error => {
    console.error(`❌ Fetch failed for endpoint ${index + 1}:`, error);
  });
  
  // Test with Image
  const img = new Image();
  img.crossOrigin = 'anonymous';
  
  img.onload = () => {
    console.log(`✅ Image load success for endpoint ${index + 1}`);
  };
  
  img.onerror = (error) => {
    console.error(`❌ Image load failed for endpoint ${index + 1}:`, error);
  };
  
  img.src = url;
});

// Also test a simple XMLHttpRequest
const xhr = new XMLHttpRequest();
xhr.open('GET', testEndpoints[0], true);
xhr.onreadystatechange = function() {
  if (xhr.readyState === 4) {
    if (xhr.status === 200) {
      console.log('✅ XHR success');
    } else {
      console.error('❌ XHR failed:', xhr.status, xhr.statusText);
    }
  }
};
xhr.send();
