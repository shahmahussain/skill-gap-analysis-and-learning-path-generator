function register(){
 fetch("/register",{
  method:"POST",
  headers:{"Content-Type":"application/json"},
  body:JSON.stringify({
    username:regUser.value,
    password:regPass.value
  })
 }).then(r=>r.text()).then(data=>{
   alert(data);
   window.location.href="login.html";
 });
}

function login(){
 fetch("/login",{
  method:"POST",
  headers:{"Content-Type":"application/json"},
  body:JSON.stringify({
    username:logUser.value,
    password:logPass.value
  })
 })
 .then(r=>r.text())
 .then(data=>{
   alert(data);

   if(data==="Admin Login"){
     window.location.href="admin.html";
   }
   else if(data==="User Login"){
     window.location.href="dashboard.html";
   }
 });
}
function getGap() {
  let career = document.getElementById("career").value;
  let skills = document.getElementById("skill").value.split(",");

  // count total skills
  document.getElementById("totalSkills").innerText = skills.length;

  fetch("http://localhost:5000/user-gap", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      career: career,
      skills: skills
    })
  })
  .then(res => res.json())
  .then(data => {
    let list = document.getElementById("gapList");
    list.innerHTML = "";

    data.forEach(s => {
      let li = document.createElement("li");
      li.innerText = s;
      list.appendChild(li);
    });

    // update missing count
    document.getElementById("missingCount").innerText = data.length;
  });
}


function goToLearning() {
  let career = document.getElementById("career").value;
  window.location.href = "learning.html?career=" + career;
}
function getLearning(){
 const career = localStorage.getItem("career");

 fetch(`/learning?career=${career}`)
 .then(r=>r.json())
 .then(d=>{
  courseList.innerHTML="";
  d.forEach(i=>courseList.innerHTML+=`<li>${i.course_name}</li>`);
 });
}
function addCareer(){
 fetch("/add-career",{
  method:"POST",
  headers:{"Content-Type":"application/json"},
  body:JSON.stringify({career:careerName.value})
 }).then(r=>r.text()).then(alert);
}

function addCareerSkill(){
 fetch("/add-career-skill",{
  method:"POST",
  headers:{"Content-Type":"application/json"},
  body:JSON.stringify({
    career:careerSkillName.value,
    skill:skillName.value
  })
 }).then(r=>r.text()).then(alert);
}

function addCourse(){
 fetch("/add-course",{
  method:"POST",
  headers:{"Content-Type":"application/json"},
  body:JSON.stringify({
    course:courseName.value,
    skill:courseSkill.value
  })
 }).then(r=>r.text()).then(alert);
}
function addCareer(){
 fetch("/add-career",{
  method:"POST",
  headers:{"Content-Type":"application/json"},
  body:JSON.stringify({career:careerName.value})
 }).then(r=>r.text()).then(alert);
}

function addCareerSkill(){
 fetch("/add-career-skill",{
  method:"POST",
  headers:{"Content-Type":"application/json"},
  body:JSON.stringify({
    career:careerSkillName.value,
    skill:skillName.value
  })
 }).then(r=>r.text()).then(alert);
}

function addCourse(){
 fetch("/add-course",{
  method:"POST",
  headers:{"Content-Type":"application/json"},
  body:JSON.stringify({
    course:courseName.value,
    skill:courseSkill.value
  })
 }).then(r=>r.text()).then(alert);
}