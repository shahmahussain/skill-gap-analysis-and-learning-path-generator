// get career from URL
const params = new URLSearchParams(window.location.search);
const career = params.get("career");

// fetch courses
fetch(`http://localhost:5000/learning?career=${career}`)
.then(res => res.json())
.then(data => {
  const list = document.getElementById("courseList");

  data.forEach(c => {
    let li = document.createElement("li");
    li.innerText = c.course_name;
    list.appendChild(li);
  });
});

// back button
function goBack(){
  window.history.back();
}