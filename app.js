const STORAGE_KEY = "book-notes";

//localStorage에서 노트를 가져오는 함수
function loadNotes(){ 
    const notes = localStorage.getItem(STORAGE_KEY);
    if(notes==null) return []; else return JSON.parse(notes);
}

//localStorage에 노트를 저장하는 함수
function saveNotes(notes){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));   
}

const form = document.getElementById("note-form");

form.addEventListener("submit", function (e) {
    e.preventDefault();//reload 방지지

    const note = {//note 변수에 form에 있던 정보를 넣기기
        id: Date.now(),
        title: document.getElementById("title").value,
        author: document.getElementById("author").value,
        readDate: document.getElementById("read-date").value,
        rating: Number(document.getElementById("rating").value),
        tags: document.getElementById("tags").value
            .split(",")
            .map(function(t) {return t.trim(); })
            .filter(function (t) {return t !== "";}),
        body: document.getElementById("body").value
    };

    const notes = loadNotes();//원래 있던 노트 배열 불러오기
    notes.push(note);//노트 배열에 새로운 노트 저장
    saveNotes(notes);//로컬 스토리지에 저장

    form.reset();//폼 비우기
    render();
});

function render(){
    const list = document.getElementById("note-list");//list라는 상수를 노트 리스트라고 정의하기기
    list.innerHTML = "";//리스트 상수 비우기기

    const notes = loadNotes();//
    notes.forEach(function (note) {
        const li = document.createElement("li");
        li.textContent = note.title + " — " + note.author + " (" + note.rating + "점)";
        list.appendChild(li);
    });
}

render();