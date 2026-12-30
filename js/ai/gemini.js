

class Gemini{

	constructor(){
		this.api_key="";
		this.model="";
		this.onSuccessful=null;
		this.onError=null;

	}

	successful(func){
		this.onSuccessful = func;
		return this.onSuccessful;
	}

	error(func){
		this.onError = func;
		return this.onError;
	}

	formatMessages(messages) {
	    return messages.map(msg => ({
	      role: msg.role,
	      parts: [{ text: msg.text }]
	    }));
	}

	get(SystemInstruction="", _contents=[]){


		const url = "https://generativelanguage.googleapis.com/v1beta/models/"+this.model+":generateContent?key="+this.api_key;
	


		let _data = {
			"systemInstruction": {
		        "parts": [
		            { "text": SystemInstruction}
		        ]
		    },
	        'contents': this.formatMessages(_contents),
	    };

	    console.log(_data);

		fetch(url, {
		    method: 'POST',
		    headers: {
	            'Content-Type': 'application/json'
	        },
		    body: JSON.stringify(_data)
		})
		.then(res => {
			console.log(res);
		    return res.json();
		})
		.then(result => {
		    console.log(result.candidates);
		    if(result.candidates[0].finishMessage){
		    	this.onError(result.candidates[0].finishMessage);

		    }

		    if(!result.candidates){
		    	this.onError(result.error.message);
		    }

		    if (result.candidates && result.candidates[0]) {
		    	this.onSuccessful(result.candidates[0].content.parts[0].text);
		    }
		})
		.catch(err => {
			this.onError(err);
		});
	}

	

	
}
