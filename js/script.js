window.addEventListener('load', function(){
	const chat = new ChatAi;
});


class ChatAi{

	constructor(){
		this.model = '';
		this.visual_pack = {};

		this.live2dInstance = null;

		this.Chats={};
		this.ChatSelect = 0;
		this.ChatSetings = {};
		this.historyArray = [];
		this.ai_message='';
		this.auto_speak=false;
		this.chat_edit_id=0;

		this.SystemInstruction="";
		this.submit=true;
		this.update_memory=false;
		this.sound_message = new ChatSound('sfx/message.mp3');

		//

		this.ChatAI = document.getElementById('chat-ai');
		this.dialogBoard = this.ChatAI.querySelector('.dialog-board');
		this.stageContainer = document.getElementById("stage-wrap");

		if(location.hash=='#clc'){
			if(confirm(text.confirmClearAll)){
				localStorage.clear();
			}
			location.hash = '';
			location.reload();
		}

		

		

		this.Load();

		//this.ai_start = this.getFirstContext();

		const t = this;

		this.ChatAI.querySelector('.chat-panel .menu').addEventListener('click',()=>{
			this.ChatAI.querySelector('.chat-panel .menu').classList.toggle("open");
		});

		this.ChatAI.querySelector('.send').addEventListener('click',()=>{
			if(this.submit){
				this.Message();
			}
		});

		document.getElementById('user-message').addEventListener('keydown', (e) => {
		    if (e.key === 'Enter' && !e.shiftKey) {
		        e.preventDefault(); 
		        if(this.submit){
					this.Message();
				}
		    }
		});

		this.ChatAI.querySelector('.butNewChat').addEventListener('click',()=>{
			if (confirm(text.confirmClearChat)){
				this.ResetChat();
			}
		});

		this.ChatAI.querySelector('.butChats').addEventListener('click',()=>{
			this.ViewChatsList();
		});

		document.querySelector('.win-chats .close').addEventListener('click',()=>{
			document.querySelector('.screen-chats').classList.remove("open");
		});


		


		this.ChatAI.querySelector('.butSettings').addEventListener('click',()=>{
			this.WindSettings();
		});

		document.querySelector('.screen-settings .butCancel').addEventListener('click',()=>{
			document.querySelector('.screen-settings').classList.remove("open");
		});

		document.querySelector('.screen-settings .butSave').addEventListener('click',()=>{
			this.SaveSettings();
		});

		this.ChatAI.querySelector('.butBackup').addEventListener('click',()=>{
			document.querySelector('.screen.backup').classList.add("open");
		});
		this.ChatAI.querySelector('.screen.backup .butCancel').addEventListener('click',()=>{
			document.querySelector('.screen.backup').classList.remove("open");
		});

		document.getElementById('btn-export-chats').addEventListener('click', () => {
		    this.ExportChats();
		});

		document.getElementById('btn-import-chat').addEventListener('change', async (event) => {
		    const file = event.target.files?.[0];
		    if (!file) return;

		    try {
		        const importedData = await this.ImportChatFile(file);
		        console.log('Отримані дані з .blj:', importedData);

		        // Приклад використання, якщо всередині структура { type, chats, history }
		        // або чистий масив/об'єкт
		        if (importedData && typeof importedData === 'object') {
		            this.Chats = importedData.chats;
		            this.SaveChats();

		            for (const id in importedData.memory){
				    	localStorage.setItem('chat_memory_' + id, importedData.memory[id]);
				    };

				    for (const id in importedData.history){
				    	localStorage.setItem('chat_history_' + id, JSON.stringify(importedData.history[id]));
				    };

				    location.reload();
		        }
		    } catch (err) {
		        console.error('Помилка імпорту:', err);
		        alert(err.message || 'Не вдалося прочитати файл.');
		    } finally {
		        // Скидаємо значення, щоб можна було повторно обрати той самий файл
		        event.target.value = '';
		    }
		});


		/*document.querySelector('.win-setings .butSave').addEventListener('click',()=>{
			//this.SaveSettings();
		});*/

		document.querySelector('.butCreateChat').addEventListener('click',()=>{
			document.querySelector('.win-chat-settings').classList.add("create");
			document.querySelector('.screen-chat-settings').classList.add("open");
			document.getElementById('chat-opt-name').value = '';
			document.getElementById('chat-opt-bot-name').value = '';
			document.getElementById('chat-opt-character-personality').value = '';
			document.getElementById('chat-opt-first-scene').value = '';
			document.getElementById('chat-opt-memory').value = '';
			document.getElementById('generateFirstMessage').checked = false;
			document.getElementById('chat-opt-memory-mode').value = 'standard';
			document.getElementById('chat-opt-memory-prompt').value = '';
		});

		document.querySelector('.win-chat-settings .butCancel').addEventListener('click',()=>{
			document.querySelector('.screen-chat-settings').classList.remove("open");
			document.querySelector('.win-chat-settings').classList.remove("create");
		});

		document.querySelector('.win-chat-settings .butAdd').addEventListener('click',()=>{
			this.CreateChat();
		});

		document.querySelector('.win-chat-settings .butSave').addEventListener('click',()=>{
			this.ChatSave();
		});

		

		

		this.ChatAI.querySelector('.chat-container .dialog-board').addEventListener('click',(e)=>{
			if(e.target.closest('.speaker')){
				const speakerButton = e.target.closest('.speaker');
				const  contMes = speakerButton.closest('.model');
				const message = contMes.querySelector('.message').innerText;
				this.Speak(message);
			}

			if(e.target.closest('.ai-repeat')){
				document.querySelectorAll('.chat-container .dialog-board .error').forEach(el => el.remove());
				if(this.update_memory){
					this.UpdateChatMemory();
				}else{
					this.getAI(this.GetContextMessages());
				}
				
			}
			
		});



	    this.ChatAI.querySelector('.win-chats .chats-list').addEventListener('click', (e) => {
	        
	        if (e.target.closest('.chat-name')) {
	        	this.ChatAI.querySelector('.dialog-board').innerHTML='';
	            const chatId = e.target.closest('.chat-name').dataset.id;
	            this.ChatSelect=chatId;
				localStorage.setItem('chat_select',chatId) ;
	            document.querySelector('.screen-chats').classList.remove("open");
	            this.LoadHistory();
	            this.LoadChat();
	        }

	        if (e.target.closest('.chat-edit')) {
	            this.ChatEdit(e.target.closest('.chat-edit').dataset.id);
	        }
	        if (e.target.closest('.chat-delete')) {
	        	this.DeleteChat(e.target.closest('.chat-delete'));
	        }
	    });



	    document.getElementById('ai-model').value = this.getSetting('select-ai-model', 'gemini-3.1-flash-lite');

	    document.getElementById('ai-model').addEventListener('change',(event)=>{
			this.setSetting('select-ai-model', event.target.value);
		});

		
	    /*document.querySelector('.set-memory').addEventListener('click',()=>{
			this.UpdateChatMemory();
		});*/

	    if (window.innerWidth < 1000) {
		  this.ChatAI.querySelector('.chat-container .dialog-board ').addEventListener('click',(e)=>{
				if(e.target.closest('.photo')){
					this.ChatAI.querySelector('.visual-panel').classList.add('open');
				}
			});
		}

		this.ChatAI.querySelector('.visual-panel .close').addEventListener('click',(e)=>{
			this.ChatAI.querySelector('.visual-panel').classList.remove('open');
		});

	}



	Load(){

		
		this.LoadChats();

		if(Object.keys(this.Chats).length === 0){
			DefaultChats.forEach((item)=>{
				this.AddChat(
					item.name,
					item.character_name,
					item.persona_description,
					item.first_scene,
					item.greeting_mode,
					item.visual_pack,
					item.note_rule,
					item.last_message_time,
					item.memory_mode,
					item.memory_prompt,
				);
			});
		}
		
		this.LoadHistory();
		this.LoadChat();


		for(let i in VisualPacks){
			document.getElementById('visual-pack').insertAdjacentHTML('beforeend', `<option value="${i}">${VisualPacks[i].name}</option>`);
		}
		
	}

	SwitchVisualModel(packKey='shizuku_live2d') {
        this.visual_pack = VisualPacks[packKey];

        this.stageContainer.innerHTML = '';

 		

        if (this.visual_pack.type === 'live2d') {
            this.stageContainer.innerHTML = '<canvas id="canvas"></canvas>';
   
            this.live2dInstance = new Girl_Animation();
            
        } else if (this.visual_pack.type === 'gallery') {

        	if (this.live2dInstance) {
	            //this.live2dInstance.destroy();
	            this.live2dInstance = null;
	        }

            this.stageContainer.innerHTML = `<img id="gallery-image" src="visual_modes/${this.visual_pack.basePath}/${this.visual_pack.mainImage}" class="story-frame-img" alt="Scene">`;
        }

        if(this.visual_pack.backgroundImage){
        	this.ChatAI.querySelector('.visual-panel').style.backgroundImage = `url("visual_modes/${this.visual_pack.basePath}/${this.visual_pack.backgroundImage}")`;
        }else{
        	this.ChatAI.querySelector('.visual-panel').style.backgroundImage='';
        }

        
    }

	AddMessage(message='',type='user',_history=true,timestamp=0){


		if(_history){
			this.AddHistory(message,type);
		}


		message=this.ChatAction(message,_history);

		let messageHTML = '<div class="'+type+' message-item">';
		const photo_style = `style="background-image: url('visual_modes/${this.visual_pack.basePath}/${this.visual_pack.mainImage}');"`;
		if(type=='model'){
			messageHTML+= '<div class="row"><div class="photo" '+photo_style+' ></div>';
			messageHTML+= '<div class="name">'+this.Chats[this.ChatSelect].name +'</div></div>';
		}
		
		

		if(type=='error'){
			message+= '<div class="p-c"><button class="ai-repeat">Повторити</button></div>';
		}


		messageHTML+= '<div class="message">'+message;
		messageHTML+= '<div class="message-time">'+formatTimestamp(timestamp)+'</div>';
		messageHTML+= '</div>';
		if(type=='model'){
			messageHTML+= '<div class="speaker"></div>';
		}
		messageHTML+= '</div>';
		messageHTML = messageHTML.replaceAll('{user}', this.getUserName());
		messageHTML = messageHTML.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
		messageHTML = messageHTML.replace(/\*(.*?)\*/g, '<i>$1</i>');
		this.ChatAI.querySelector('.dialog-board').insertAdjacentHTML('beforeend', messageHTML);
		
		setTimeout(() => {
			const messages = this.dialogBoard.querySelectorAll('.message-item');
			const lastMessage = messages[messages.length - 1];
			if (!lastMessage) return;

			lastMessage.scrollIntoView({
				behavior: 'smooth', //  'auto' / 'instant'
				block: 'start'
			});
		}, 10);
	}


	


	ChatAction(message='',_history=true){
		let live2d_acrion=false;
		if(!message.includes('[=') || !this.visual_pack.commands) return message;
		this.visual_pack.commands.forEach((item, key)=>{
			if(message.includes('[='+key+']')){

				if(this.visual_pack.type=='gallery'){
					message = message.replaceAll('[='+key+']', `<div class="message-image"><img  src="visual_modes/${this.visual_pack.basePath}/${item.name}" ></div>`); 
				}

				if(this.visual_pack.type=='live2d'){
					
					message = message.replaceAll('[='+key+']', ''); 
					
					if(_history && !live2d_acrion){
						live2d_acrion=true;
						console.log(item.name);
						this.live2dInstance.setSound(this.getSetting('live2d-sound-enabled',true));
						this.live2dInstance.playMotion(item.name);

					}
				}
				
			}
		});
		return message;
	}


	LoadChat(){
		if(!this.Chats[this.ChatSelect])this.ChatSelect=1;
		this.ChatSettings = this.Chats[this.ChatSelect];
		this.SwitchVisualModel(this.ChatSettings.visual_pack);


		if(this.historyArray.length==0){
			this.ResetChat();
			return false;
		}
		let last_role='';
		console.log(this.ChatSelect);
		this.historyArray.forEach(element=>{
			this.AddMessage(element.text,element.role,false,element.timestamp);
			last_role = element.role;
		});



		if(last_role=='user'){
			this.AddMessage('AI Error: 😢','error',false);
		}
	}

	Message(){
		let mes = document.getElementById('user-message').value;
		document.getElementById('user-message').value='';
		this.AddMessage(mes);
		this.getAI(this.GetContextMessages());
	}

	GetContextMessages(){
		const limit = Number(this.getSetting('context-messages-limit',0));

	    if (limit <= 0) {
	        return this.historyArray;
	    }

	    return this.historyArray.slice(-limit);
	}

	getSystemPrompt(){
		const now = new Date();
		let prompt = this.Chats[this.ChatSelect].persona_description+'\n' ;

		const noteRule = this.Chats[this.ChatSelect].note_rule;
		if (noteRule) {
			prompt += text.noteTagPrefix + noteRule + text.noteTagSuffix;
		}

		if(this.getSetting('anonymize-name',true)){
			prompt += text.anonymizedUser;
		}else{
			prompt+=text.namedUserPrefix +this.getUserName()+'\n';
		}
		
		
		prompt+=text.currentDateTimePrefix +now.toLocaleString()+' ('+now.toLocaleDateString('uk-UA',{weekday: 'long',})+')'+'\n';
		if(this.visual_pack.commands){


			prompt+=text.commandsHeader;
			prompt+=text.commandsIntro;

			this.visual_pack.commands.forEach((item, key)=>{
				prompt+=`[=${key}]  — ${item.description}\n`;
			});

			//prompt+=text.commandFormat;

		}else{
			if(this.visual_pack.description_commands){
				prompt+=this.visual_pack.description_commands+'\n';
			}
		}
		
		prompt+= text.preliminary_memory_description + this.getMemory() + '\n';
		//prompt+=text.messageTimestampSuffixHint;

		let last_message_time = 0;
		console.log(this.historyArray);
		console.log(this.historyArray.length);
		if(this.historyArray.length>2){
			console.log('OK');
			const prevMsg = this.historyArray[this.historyArray.length - 2];
			console.log(prevMsg);
			last_message_time = Number(prevMsg.timestamp);
		}

		console.log(last_message_time);
		if(this.Chats[this.ChatSelect].last_message_time && last_message_time>0){
			const now_last_message = new Date(last_message_time);
			prompt+=text.lastMessageTimePrefix + now_last_message.toLocaleString('uk-UA') + text.lastMessagePauseHint;
		}

		return prompt;
	}


	getUserName(){
		return this.getSetting('user-name','Unknown');
	}


	getFirstContext(){
		return text.context + this.Chats[this.ChatSelect].first_scene ;
	}

	

	getAI(_contents=[],SystemInstruction=''){


		this.DisableSubmit();

		if(SystemInstruction==''){
			SystemInstruction = this.getSystemPrompt();
		}
		
		console.log(SystemInstruction);
		console.log(_contents);

		this.model = document.getElementById('ai-model').value;
		let aiProvider = null;
		if(this.model=='local-ollama'){
			aiProvider = new Ollama();
			aiProvider.host = this.getSetting('ollama-local-hots');
			aiProvider.model = this.getSetting('ollama-local-model')
			console.log('Connect Ollama');
			if(aiProvider.host==''){
				this.AddMessage(text.error_ollama_host,'error',false);
				this.EnableSubmit();
				return false;
			}
		}else{
			aiProvider = new Gemini();
			aiProvider.api_key = this.getSetting('gemini-api-key');
			aiProvider.model = this.model;
			console.log('Connect Gemini');
			if(aiProvider.api_key==''){
				this.AddMessage(text.error_gemini_api_key,'error',false);
				this.EnableSubmit();
				return false;
			}
		}

		if(aiProvider.model==''){
			this.AddMessage(text.error_ollama_model,'error',false);
			this.EnableSubmit();
			return false;
		}
	
		
		console.log('Model:'+this.model);

		aiProvider.successful((text)=>{
			console.log(text);
			if(!this.update_memory){
				this.EnableSubmit();
				this.ai_message = text;
		    	this.AddMessage(this.ai_message,'model');
		    	if(this.getSetting('auto-read-ai',false)){
		    		this.Speak(this.ai_message);
		    	}

		    	if(this.getSetting('sound-message-ai',false)){
		    		this.sound_message.play();
		    	}

		    	const interval = Number(this.getSetting('memory-update-interval', 0));
				const count = this.historyArray.length; 

				let shouldUpdateMemory = false;

				if (count > 2) {
					if (interval <= 0) {
						shouldUpdateMemory = true;
					} else if (count % interval === 0) {
						shouldUpdateMemory = true;
					}
				}


		    	if(this.getSetting('memory-enabled',true) && shouldUpdateMemory){
		    		this.DisableSubmit();
		    		setTimeout(()=>{
		    			this.UpdateChatMemory();
		    		}, this.getSetting('memory-delay-ms','20000'));
		    	}
		    }else{
		    	this.update_memory = false;
		    	this.EnableSubmit();
		    	this.setMemory(text);
		    	console.log('Memory Save');
		    	console.log(text);
		    }
		});

		aiProvider.error((text)=>{
			console.log(text);
			this.AddMessage('AI Error : ' + text,'error',false);
		});
		
		aiProvider.get(SystemInstruction,_contents);
	}


	UpdateChatMemory(){
		this.update_memory=true;
		this.DisableSubmit();
			let agent_memory = text.agent_memory_standard;
			if(this.Chats[this.ChatSelect].memory_mode=='character'){
				agent_memory = text.agent_memory_character.replaceAll('{character_name}', this.Chats[this.ChatSelect].character_name);
			}
			if(this.Chats[this.ChatSelect].memory_prompt!=''){
				agent_memory = this.Chats[this.ChatSelect].memory_prompt;
			}
			agent_memory+='\n';
			let SystemInstruction = agent_memory;
			SystemInstruction+= text.preliminary_memory_description;
			SystemInstruction+= this.getMemory() + '\n';
			//SystemInstruction+= text.agent_memory_task;

			const botLabel = this.Chats[this.ChatSelect].character_name || 'AI model';
			const userLabel = this.getSetting('anonymize-name',true) ? 'User' : this.getUserName();

			const contentsForMemory = [
		        ...this.GetContextMessages().map(msg => {
			        const speaker = msg.role === 'model' ? botLabel : userLabel;
			        return {
			            ...msg,
			            text: `${speaker}: ${msg.text}`
			        };
			    }),

		        {
		            role: 'user',
		            text: text.agent_memory_task
		        }
		    ];


			this.getAI(contentsForMemory, SystemInstruction);
			

		
	}

	getMemory(id=0){
		if(id==0)id = this.ChatSelect;
		return localStorage.getItem('chat_memory_' + id) || text.missing;
	}

	setMemory(_value=''){
		localStorage.setItem('chat_memory_' + this.ChatSelect, _value);
	}





	AddChat(name='Unknown', character_name='',persona_description='', first_scene='', greeting_mode=true, visual_pack='',note_rule='',last_message_time=false, memory_mode='', memory_prompt=''){
		let chatId  = 0;

		if(Object.keys(this.Chats).length > 0){
			chatId = Math.max(...Object.keys(this.Chats));
		}

		chatId++;
		this.Chats[chatId]={
			'id': chatId,
			'name': name,
			'character_name': character_name,
			'persona_description': persona_description,
			'note_rule': note_rule,
			'first_scene': first_scene,
			'greeting_mode': greeting_mode,
			'visual_pack': visual_pack,
			'last_message_time': last_message_time,
			'memory_mode': memory_mode,
			'memory_prompt': memory_prompt,
		};


		console.log(this.Chats);
		this.ChatSelect=1;

		localStorage.setItem('chat_select',this.ChatSelect) ;
		
		this.SaveChats();

	}

	LoadChats() {
		this.ChatSelect = localStorage.getItem('chat_select') || 0;

	    const saved = localStorage.getItem('Chats');
	    this.Chats = saved ? JSON.parse(saved) : {}; 
	}


	SaveChats() {
	    localStorage.setItem('Chats', JSON.stringify(this.Chats));
	    return true;;
	}

	ResetChat(){
		localStorage.setItem('chat_history'+this.ChatSelect,'');
		this.setMemory('');
		this.historyArray = [];
		this.ChatAI.querySelector('.dialog-board').innerHTML = '';
		const ai_start = this.getFirstContext();
		if(ai_start!=''){
			if(this.Chats[this.ChatSelect].greeting_mode){
				this.getAI([{ text: ai_start }]);
			}else{
				this.AddMessage(this.Chats[this.ChatSelect].first_scene,'model');
			}
		}
	}

	AddHistory(message='',type='user') {
		this.historyArray.push({ "role": type, "text": message, "timestamp": Date.now()});
	    localStorage.setItem('chat_history_'+this.ChatSelect, JSON.stringify(this.historyArray));
	}

	LoadHistory() {
	    const saved = localStorage.getItem('chat_history_'+this.ChatSelect);
	    this.historyArray =  saved ? JSON.parse(saved) : []; // Якщо порожньо, повертаємо новий масив
	}

	Speak(text=''){
		if(this.getSetting('tts-source-select','browser')=='browser'){
			this.SpeakBrowser(text);
		}else{
			new GoogleSpeak(text);
		}
	}

	SpeakBrowser(text=''){
		speechSynthesis.getVoices().map(v => `${v.name} | ${v.lang} | local=${v.localService}`)
		const utterance = new SpeechSynthesisUtterance(text);
		utterance.lang = this.getSetting('tts-browser-lang','en-US'); 
		// Швидкість мовлення (від 0.1 до 10, де 1 — нормальна швидкість)
		utterance.rate = 1.0; 
		// Тональність/висота голосу (від 0 до 2, де 1 — стандартний рівень)
		utterance.pitch = 1.0; 
		// Гучність (від 0 до 1)
		utterance.volume = 1.0;

        window.speechSynthesis.speak(utterance);
	}


	


	ViewChatsList(){
		const chatsContainer = document.querySelector('.screen-chats .chats-list');
		chatsContainer.innerHTML='';
		for(let i in this.Chats){
			chatsContainer.insertAdjacentHTML('beforeend', `
				<div class="chat-item" data-id="${this.Chats[i].id}">
				    <div class="chat-name" data-id="${this.Chats[i].id}">${this.Chats[i].name}</div>

				    <div class="chat-button">
					    <div class="chat-edit" data-id="${this.Chats[i].id}"></div>
					    <div class="chat-delete" data-name="${this.Chats[i].name}" data-id="${this.Chats[i].id}"></div>
					</div>
				</div>
			`);
		}



		document.querySelector('.screen-chats').classList.add("open");
	}

	CreateChat(){
		if(!document.getElementById('chat-opt-name').value){
			alert('Заповніть поле: І`мя');
			return false;
		}
		if(!document.getElementById('chat-opt-character-personality').value){
			alert('Заповніть поле: Особистість персонажа');
			return false;
		}

		this.AddChat(
			document.getElementById('chat-opt-name').value,
			document.getElementById('chat-opt-bot-name').value,
			document.getElementById('chat-opt-character-personality').value,
			document.getElementById('chat-opt-first-scene').value,
			document.getElementById('generateFirstMessage').checked,
			document.getElementById('visual-pack').value,
			document.getElementById('chat-opt-note-rule').value,
			document.getElementById('chat-opt-last-message-time').checked,
			document.getElementById('chat-opt-memory-mode').value,
			document.getElementById('chat-opt-memory-prompt').value
		);

		document.querySelector('.screen-chat-settings').classList.remove("open");
		document.querySelector('.win-chat-settings').classList.remove("create");
		this.ViewChatsList();
	}

	ChatEdit(chatId=0){
		this.chat_edit_id = chatId;
		document.querySelector('.screen-chat-settings').classList.add("open");
		document.getElementById('chat-opt-name').value = this.Chats[chatId].name;
		document.getElementById('chat-opt-bot-name').value = this.Chats[chatId].character_name;
		document.getElementById('chat-opt-character-personality').value = this.Chats[chatId].persona_description;
		document.getElementById('chat-opt-note-rule').value = this.Chats[chatId].note_rule || '';
		document.getElementById('chat-opt-first-scene').value = this.Chats[chatId].first_scene;
		document.getElementById('generateFirstMessage').checked = this.Chats[chatId].greeting_mode;
		document.getElementById('visual-pack').value = this.Chats[chatId].visual_pack || 'shizuku_live2d';
		document.getElementById('chat-opt-memory').value = this.getMemory(chatId);
		document.getElementById('chat-opt-last-message-time').checked = this.Chats[chatId].last_message_time;
		document.getElementById('chat-opt-memory-mode').value = this.Chats[chatId].memory_mode || 'standard';
		document.getElementById('chat-opt-memory-prompt').value = this.Chats[chatId].memory_prompt || '';


	}

	ChatSave(){
		if(this.chat_edit_id==0)return false;

		if(!document.getElementById('chat-opt-name').value){
			alert('Заповніть поле: І`мя');
			return false;
		}
		if(!document.getElementById('chat-opt-character-personality').value){
			alert('Заповніть поле: Особистість персонажа');
			return false;
		}

		this.Chats[this.chat_edit_id].name = document.getElementById('chat-opt-name').value;
		this.Chats[this.chat_edit_id].character_name = document.getElementById('chat-opt-bot-name').value;
		this.Chats[this.chat_edit_id].persona_description = document.getElementById('chat-opt-character-personality').value;
		this.Chats[this.chat_edit_id].note_rule = document.getElementById('chat-opt-note-rule').value;
		this.Chats[this.chat_edit_id].first_scene = document.getElementById('chat-opt-first-scene').value;
		this.Chats[this.chat_edit_id].greeting_mode = document.getElementById('generateFirstMessage').checked;
		this.Chats[this.chat_edit_id].visual_pack = document.getElementById('visual-pack').value;
		this.Chats[this.chat_edit_id].last_message_time = document.getElementById('chat-opt-last-message-time').checked;
		this.Chats[this.chat_edit_id].memory_mode = document.getElementById('chat-opt-memory-mode').value;
		this.Chats[this.chat_edit_id].memory_prompt = document.getElementById('chat-opt-memory-prompt').value;

		this.SaveChats();

		document.querySelector('.screen-chat-settings').classList.remove("open");
		this.ViewChatsList();
	}


	DeleteChat(chat){
    	console.log(this.Chats);
        if(confirm(`Бажаєте видалити чат "${chat.dataset.name}" ?`)){
        	const delete_id = chat.dataset.id;
        	localStorage.removeItem('chat_history_' + delete_id);
        	delete this.Chats[delete_id];
        	this.SaveChats();
        	this.ViewChatsList();
        }
	}


	getSetting(_name="",_default=""){
		const raw = localStorage.getItem('setting_' + _name);
	    if (raw === null) return _default;

	    try {
	        return JSON.parse(raw);
	    } catch {
	        return raw;
	    }
	}

	setSetting(_name="",_value=""){
		localStorage.setItem('setting_'+_name, JSON.stringify(_value));
	}

	WindSettings(){
		document.querySelector('.screen-settings').classList.add("open");
		document.getElementById('setting-gemini-api-key').value = this.getSetting('gemini-api-key');
		document.getElementById('setting-ollama-local-hots').value = this.getSetting('ollama-local-hots');
		document.getElementById('setting-ollama-local-model').value = this.getSetting('ollama-local-model');
		document.getElementById('setting-user-name').value = this.getSetting('user-name','Unknown');
		document.getElementById('setting-anonymize-name').checked = this.getSetting('anonymize-name',true);
		document.getElementById('setting-context-messages-limit').value = this.getSetting('context-messages-limit','15');
		document.getElementById('setting-memory-enabled').checked = this.getSetting('memory-enabled',true);
		document.getElementById('setting-memory-update-interval').value = this.getSetting('memory-update-interval','0');
		document.getElementById('setting-memory-delay-ms').value = this.getSetting('memory-delay-ms','20000');
		document.getElementById('setting-tts-source-select').value = this.getSetting('tts-source-select','browser');
		document.getElementById('setting-tts-browser-lang').value = this.getSetting('tts-browser-lang','en-US');
		document.getElementById('setting-live2d-sound-enabled').checked = this.getSetting('live2d-sound-enabled',true);
		document.getElementById('setting-auto-read-ai').checked = this.getSetting('auto-read-ai',false);
		document.getElementById('setting-sound-message-ai').checked = this.getSetting('sound-message-ai',false);
	}

	SaveSettings(){

		this.setSetting('gemini-api-key', document.getElementById('setting-gemini-api-key').value);
		this.setSetting('ollama-local-hots', document.getElementById('setting-ollama-local-hots').value);
		this.setSetting('ollama-local-model', document.getElementById('setting-ollama-local-model').value);
		this.setSetting('user-name', document.getElementById('setting-user-name').value);
		this.setSetting('anonymize-name', document.getElementById('setting-anonymize-name').checked);
		this.setSetting('context-messages-limit', document.getElementById('setting-context-messages-limit').value);
		this.setSetting('memory-enabled', document.getElementById('setting-memory-enabled').checked);
		this.setSetting('memory-update-interval', document.getElementById('setting-memory-update-interval').value);
		this.setSetting('memory-delay-ms', document.getElementById('setting-memory-delay-ms').value);
		this.setSetting('tts-source-select', document.getElementById('setting-tts-source-select').value);
		this.setSetting('tts-browser-lang', document.getElementById('setting-tts-browser-lang').value);
		this.setSetting('live2d-sound-enabled', document.getElementById('setting-live2d-sound-enabled').checked);
		this.setSetting('auto-read-ai', document.getElementById('setting-auto-read-ai').checked);
		this.setSetting('sound-message-ai', document.getElementById('setting-sound-message-ai').checked);

		document.querySelector('.screen-settings').classList.remove("open");
	}

	EnableSubmit(){
		this.submit = true;
		this.ChatAI.classList.remove('disable-submit');
	}

	DisableSubmit(){
		this.submit = false;
		this.ChatAI.classList.add('disable-submit');
	}


	ExportChats(){

		let exportData = {
			app: 'bilka-ai-chat',
	        version: 1,
	        exportedAt: new Date().toISOString(),
			type:'json',
			scope: 'all', // 'all' | 'single'
			chats:[],
			history:{},
			memory:{},
		};
	    exportData.chats = this.Chats;

	    for (const i in this.Chats){
	    	const id = this.Chats[i].id;
	    	const saved = localStorage.getItem('chat_history_'+id);
	    	const arrChat =  saved ? JSON.parse(saved) : [];
	    	exportData.history[id] = arrChat;
	    	exportData.memory[id] = localStorage.getItem('chat_memory_' + id) || '';
	    };


	    console.log(exportData);



	    // 2. Перетворюємо у відформатований JSON (null, 2 — робить відступи для читабельності)
	    const jsonString = JSON.stringify(exportData, null, 2);

	    // 3. Створюємо Blob (файл у пам'яті браузера)
	    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });

	    // 4. Генеруємо тимчасове посилання та імітуємо клік для завантаження
	    const url = URL.createObjectURL(blob);
	    const link = document.createElement('a');
	    link.href = url;
	    link.download = `bilka-ai-chat.blj`;

	    document.body.appendChild(link);
	    link.click();

	    // 5. Прибираємо тимчасові елементи з DOM і пам'яті
	    document.body.removeChild(link);
	    URL.revokeObjectURL(url);
	}

	async ImportChatFile(file) {
	    const text = await file.text();

	    let parsed;
	    try {
	        parsed = JSON.parse(text);
	    } catch {
	        throw new Error('Файл не містить коректного JSON.');
	    }

	    if (parsed === null || typeof parsed !== 'object') {
	        throw new Error('Неочікуваний формат даних у файлі.');
	    }

	    return parsed;
	}


	/*LoadChatSettings(){
		document.getElementById('opt-character-personality').value = localStorage.getItem('character-personality') || '';
		document.getElementById('opt-first-scene').value = localStorage.getItem('first_scene') || '';
		document.querySelector('.screen-settings').classList.add("open");
	}

	SaveChatSettings(){
		localStorage.setItem('character-personality',document.getElementById('opt-character-personality').value);
		localStorage.setItem('first_scene',document.getElementById('opt-first-scene').value);
		document.querySelector('.screen-settings').classList.remove("open");
	}*/


	



}


class ChatSound {
    constructor(src = 'sfx/message.mp3') {
        this.audio = new Audio(src);
        this.audio.preload = 'auto';
        this.audio.volume = 0.3;
    }

    play(){
        this.audio.currentTime = 0;
        this.audio.play().catch(err => {
            console.warn('Не вдалося відтворити звук повідомлення:', err);
        });
    }
}


function formatTimestamp(timestamp=0) {
	if(timestamp==0) timestamp = Date.now();
	const d = new Date(timestamp);
	const day = String(d.getDate()).padStart(2, '0');
	const month = String(d.getMonth() + 1).padStart(2, '0');
	const year = d.getFullYear();
	const hours = String(d.getHours()).padStart(2, '0');
	const minutes = String(d.getMinutes()).padStart(2, '0');

	return ` ${day}.${month}.${year} ${hours}:${minutes}`;
}