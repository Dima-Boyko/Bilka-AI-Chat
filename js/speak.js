

class GoogleSpeak{

	constructor(text=""){
		// 1. Очищаємо текст від зайвих емодзі чи символів, які можуть ламати URL
        this.cleanText = text.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '');

        // 2. Розбиваємо великий текст на шматки (по крапках, знаках оклику та питання)
        // Регулярний вираз ділить текст так, щоб шматки були не більше ~150 символів
        this.chunks = this.cleanText.match(/[^.!?]+[.!?]*|.{1,150}/g) || [this.cleanText];
        
        this.currentChunkIndex = 0;

        // Знаходимо або створюємо аудіо-елемент
        this.audio = document.getElementById('ai-speaker-audio');
        if (!this.audio) {
            this.audio = document.createElement('audio');
            this.audio.id = 'ai-speaker-audio';
            // Додаємо атрибут crossorigin, щоб Chrome не сварився на медіа-ресурс
            //this.audio.crossOrigin = "anonymous"; 
            document.body.appendChild(this.audio);
        }


        // Коли поточний шматок закінчився — автоматично запускаємо наступний
        this.audio.onended = () => {
            this.playNextChunk();
        };

        // Зупиняємо старе аудіо перед новим стартом
        this.audio.pause();
        
        // Запускаємо перший шматок
        this.playNextChunk();
	}


	playNextChunk() {
        if (this.currentChunkIndex < this.chunks.length) {
            let textToSpeak = this.chunks[this.currentChunkIndex].trim();
            this.currentChunkIndex++;
            // Пропускаємо порожні шматки
            if (textToSpeak.length === 0) {
                
                this.playNextChunk();
                return;
            }

            const encodedText = encodeURIComponent(textToSpeak);
            
            // Змінюємо клієнта на 'tw-ob' або 'gtx' (gtx часто стабільніший для великих запитів у Linux)
            this.audio.src = `https://translate.google.com/translate_tts?ie=UTF-8&tl=uk&client=gtx&q=${encodedText}`;
            
            this.audio.play()
                .then(() => {
                	console.log("Відтворюється шматок:", textToSpeak);
                   
                })
                .catch(err => {
                    console.error("Помилка відтворення аудіо на шматку:", textToSpeak, err);
                    // Якщо один шматок збився, пробуємо грати наступний
                    this.currentChunkIndex++;
                    //this.playNextChunk();
                });
        }
    }
}





async function SpeakLocal(text) {

    const response = await fetch("http://localhost:5000", {
        method: "POST",
        headers: {
            "Content-Type": "text/plain"
        },
        body: text
    });

    const blob = await response.blob();

    const url = URL.createObjectURL(blob);

    const audio = new Audio(url);

    audio.play();
}



