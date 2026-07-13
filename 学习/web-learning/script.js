const resultText = document.querySelector("#resultText");
const checkButton = document.querySelector("#checkButton");

const minutesInput = document.querySelector("#minutesInput");
const checkButton = document.querySelector("#checkButton");
const resultText = document.querySelector("#resultText");

checkButton.addEventListener("click", function () {
  const minutes = Number(minutesInput.value);

  if (minutes >= 30) {
    resultText.textContent = "今天学习达标，很稳。";
  } else {
    resultText.textContent = "今天还没达标，再学一会儿。";
  }
});