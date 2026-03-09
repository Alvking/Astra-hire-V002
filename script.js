
let alljobs = [];
let currentPage = 0;
let jobsPerPage = 9;
const url = "https://www.arbeitnow.com/api/job-board-api";

async function fetchjobs(){
    try{
        const res = await fetch(url);
        const data = await res.json();
        console.log(data);
        alljobs = data.data;
        displayjobs();
        setupPagination();
    }
    catch (error) {
        console.error("waiting to load", error);
    }
}
fetchjobs();
async function displayjobs(){
    const jobcontainer = document.querySelector(".job-container");
    const totalPages = Math.max(1, Math.ceil(alljobs.length / jobsPerPage));
    if (currentPage >= totalPages) currentPage = totalPages - 1;
    if (currentPage < 0) currentPage = 0;

    const jobs = alljobs.slice(currentPage * jobsPerPage, (currentPage + 1) * jobsPerPage);
    jobcontainer.innerHTML = "";

    if (!jobs || jobs.length === 0) {
        jobcontainer.innerHTML = '<div class="no-jobs">No jobs available.</div>';
        return;
    }

    await Promise.all(jobs.map(async (job) => {
        try {
            if (!job.imageUrl) {
                const query = job.location || job.title || '';
                const img = await fetchPexelsImage(query);
                if (img) job.imageUrl = img;
            }
        } catch (e) {
            console.warn('image fetch failed for', job, e);
            job.imageUrl = null;
        }
    }));

    jobs.forEach(job => {
        const jobElement = document.createElement("div");
        jobElement.classList.add("job");

        const bgStyle = job.imageUrl
            ? `background-image: url('${job.imageUrl}'); background-size: cover; background-position: center; height: 180px; position: relative;`
            : `background: linear-gradient(180deg,#e9ecef,#dee2e6); height: 180px; position: relative;`;

        jobElement.innerHTML = `
        <div class="card h-100 job-card border-0 shadow-sm overflow-hidden">
          <div class="job-image-header" style="${bgStyle}">
            <div class="image-gradient-overlay" style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(0,0,0,0.12), rgba(0,0,0,0.45));"></div>
            <span class="badge-location" style="position:absolute;left:10px;bottom:10px;color:white;background:rgba(0,0,0,0.4);padding:6px 10px;border-radius:6px;font-size:13px;">
              ${job.location}
            </span>
          </div>
          <div class="card-body">
            <h2 class="card-title">${job.title}</h2>
            <p class="text">${job.company_name}</p>
            <p class="card-text">${job.location}</p>
            <a href="${job.url}" target="_blank" class="btn btn-primary stretched-link">View Job</a>
          </div>
        </div>
        `;

        jobcontainer.appendChild(jobElement);
    });

}
function setupPagination(){
  const pagination = document.getElementById("pagination");
  pagination.innerHTML = '';
  const totalPages = Math.ceil(alljobs.length / jobsPerPage);
  if (totalPages <= 1) return;

  for (let i = 0; i < totalPages; i++){
    const pageButton = document.createElement("button");
    pageButton.textContent = i + 1;
    pageButton.className = (i === currentPage) ? 'active' : '';
    pageButton.addEventListener("click", () => {
      currentPage = i;
      displayjobs();
      setupPagination();
    });
    pagination.appendChild(pageButton);
  }
}
const searchInput = document.getElementById("search-input");

searchInput.addEventListener("input", function(){

  const searchText = searchInput.value.toLowerCase();

  const filteredJobs = allJobs.filter(job =>
    job.title.toLowerCase().includes(searchText)
  );

  displayJobs(filteredJobs.slice(0,9));

});
const PEXELS_API_KEY = "CoSrFClsxLlIuMIG1OwriSXvvqAgWemyrJngxhVOD58GzC2DMKfk8Wij";
async function fetchPexelsImage(query) {
  if (!query) return null;
  try {
    const q = encodeURIComponent(query);
    const url = `https://api.pexels.com/v1/search?query=${q}&per_page=1&orientation=random`;
    const resp = await fetch(url, { headers: { Authorization: PEXELS_API_KEY } });
    if (!resp.ok) {
      console.warn("Pexels fetch failed", resp.status);
      return null;
    }
    const data = await resp.json();
    const photo = data.photos && data.photos[0];
    return photo ? (photo.src.large2x || photo.src.landscape || photo.src.large || photo.src.original || photo.src.medium) : null;
  } catch (err) {
    console.error("fetchPexelsImage error:", err);
    return null;
  }
}