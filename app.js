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

let editingId = null;
const form = document.getElementById("note-form");

form.addEventListener("submit", function (e) {
    e.preventDefault();//reload 방지

    let tags = document.getElementById("tags").value
            .split(",")
            .map(function(t) {return t.trim(); })
            .filter(function (t) {return t !== "";});//태그들을 array 안으로 trim 해서 넣어준다. 

    const badTags = tags.filter(function(t){
        return /^\d+$/.test(t);
    });//정규식 개쩌는데...? 겁나 편리하고 자주 쓰일듯

    if(badTags.length > 0){
        alert("태그에 숫자만 기입하지 마시오");
        return;
    }
        

    const note = {//note 변수에 form에 있던 정보를 넣기기
        id: editingId === null ? Date.now() : editingId,
        title: document.getElementById("title").value.trim(),
        author: document.getElementById("author").value.trim(),
        readDate: document.getElementById("read-date").value,
        rating: Number(document.getElementById("rating").value),
        tags: tags,
        body: document.getElementById("body").value
    };

    const notes = loadNotes();//원래 있던 노트 배열 불러오기
    if(editingId === null) {
        notes.push(note);//노트 배열에 새로운 노트 저장
        saveNotes(notes);
    }else{
        saveNotes(notes.map(function (n) { return n.id === editingId ? note : n; }));
    }
    resetForm();
    render();
});

function deleteNote(id){
    const notes = loadNotes().filter(function (n){
        return n.id !== id;
    });

    saveNotes(notes);

    if (editingId === id) {
        resetForm();
    }
    render();
}

function startEdit(note){
    document.getElementById("title").value = note.title;
    document.getElementById("author").value = note.author;
    document.getElementById("read-date").value = note.readDate;
    document.getElementById("rating").value = note.rating;
    document.getElementById("body").value = note.body;
    document.getElementById("tags").value = note.tags.join(", ");
    document.getElementById("edit-cancel").hidden = false;

    editingId = note.id;
    form.querySelector("button[type=submit]").textContent = "수정 저장";
}

function render(){

    const list = document.getElementById("note-list");//list라는 상수를 노트 리스트라고 정의하기
    list.innerHTML = "";//리스트 상수 비우기

    const keyword = document.getElementById("search").value.trim().toLowerCase();

    const allNotes = loadNotes();//전체 독후감 노트
    
    if(allNotes.length === 0){//저장된 전체 독후감 노트가 0개일 때
        const emptyMSg = document.createElement("li");
        emptyMSg.textContent = "독후감 노트가 없습니다.";
        list.appendChild(emptyMSg);
        return;
    }

    const notes = allNotes.filter(function(note){//
        const text = (note.title + " " + note.author + " " + note.tags.join(" ")).toLowerCase()
        return text.includes(keyword);//키워드가 있는지 없는지를 알려주기 위해 t/f를 반환한다. 
    });

    if(notes.length === 0){//검색 후 결과에 나오는 독후감 노트의 수가 0일 때 
        const emptyMSg = document.createElement("li");
        emptyMSg.textContent = "검색한 독후감 노트가 없습니다.";
        list.appendChild(emptyMSg);
        return;
    }



    const sortKey = document.getElementById("sort").value;

    if(sortKey === "title"){//제목순
        notes.sort( (a,b) => a.title.localeCompare(b.title) ); 
    }else if(sortKey === "rating"){//평점순
        notes.sort( (a, b) => b.rating - a.rating);//b가 a보다 더 크면 먼저 오도록 함. 
    }else if(sortKey === "date"){//날짜순
        notes.sort( (a, b) => b.readDate.localeCompare(a.readDate) );//최신순
    }

    notes.forEach(function (note) {
        const li = document.createElement("li");
        li.textContent = note.title + " — " + note.author + " (" + note.rating + "점)";
        const delBtn = document.createElement("button");
        delBtn.textContent = "삭제";
        delBtn.addEventListener("click", function () {
            deleteNote(note.id);
        });
        const editBtn = document.createElement("button");
        editBtn.textContent = "수정";
        editBtn.addEventListener("click", function(){
            startEdit(note);
        });
        const downloadBtn = document.createElement("button");
        downloadBtn.textContent = "다운로드";
        downloadBtn.addEventListener("click", function(){
            downloadNote(note);
        });

        li.appendChild(editBtn);
        li.appendChild(delBtn);
        li.appendChild(downloadBtn);
        list.appendChild(li);
    });
}

function resetForm(){
    editingId = null;
    form.reset();
    document.getElementById("edit-cancel").hidden = true;
    form.querySelector("button[type=submit]").textContent = "저장";
}

function deleteAll(){
    if (!confirm("독후감을 전부 삭제할까요? 되돌릴 수 없어요.")) return;
    saveNotes([]);
    resetForm();
    render();
}

function backslash(word){
    let newWord = word.split("\\").join("\\\\");
    return newWord.split("\"").join("\\\"");//역슬래쉬로 quotation mark를 escape 해야한다. 백슬래쉬 하나는 백슬래쉬 하나를 escape하는데 쓰이고 다른 하나는 quotation mark를 escape 하는데 쓰인다.
}

function toObsidian(note){

    const titleLine = "title: \"" + backslash(note.title) + "\"\n";
    const authorLine = "author: \"" + backslash(note.author) + "\"\n";
    const readDateLine = "read_date: " + note.readDate + "\n";
    const ratingLine = "rating: " + note.rating + "\n";

    let editedTags = [];

    for(let i = 0; i < note.tags.length; i++){
        editedTags.push(note.tags[i].split(" ").join("-"));
    }


    const tagsLine = "tags: [" + editedTags.join(", ") + "]\n";
    const bodyLine = note.body;

    return "---\n" + titleLine + authorLine + readDateLine + ratingLine + tagsLine + "---\n" + bodyLine + "\n";
}


function downloadNote(note){
    const blob = new Blob([toObsidian(note)], { type: "text/markdown"});
    const url = URL.createObjectURL(blob);
    const a  = document.createElement("a");
    a.href = url; 
    a.download = note.title + ".md";
    a.click();//a는 유저의 화면에 뜨지 않으므로 코드가 a를 클릭하게 해야한다. 
    URL.revokeObjectURL(url);
}

document.getElementById("search").addEventListener("input", render);
document.getElementById("delete-all").addEventListener("click", deleteAll);
document.getElementById("sort").addEventListener("change", render);
document.getElementById("edit-cancel").addEventListener("click", resetForm);//따로 넘길 값이 없어 function으로 감쌀 필요가 없음

render();