export async function log() {
  const time = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour12: false
  });


  console.log(`🥑🥑🥑🥑 ${time} 🥑🥑🥑🥑🥑`);
}
