


class Ollama{

	constructor(){
		this.api_key="";
		this.host="";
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
	      role: msg.role === "model" ? "assistant" : "user",
	      content: msg.text
	    }));
	}


	async get(SystemInstruction="", _contents=[]) {

	    const url = `http://${this.host}/api/chat`;


	    const messages = [
	        ...(SystemInstruction ? [{ role: "system", content: SystemInstruction }] : []),
	        ...this.formatMessages(_contents)
	    ];


	    const payload = {
	        model: this.model,
	        stream: false,
	        options: {
		        num_ctx: 16384
		    },
	        messages
	    };

	    console.log(payload);

	    try {
	        const res = await fetch(url, {
	            method: "POST",
	            headers: { "Content-Type": "application/json" },
	            body: JSON.stringify(payload)
	        });

	        const result = await res.json();

	        if (!res.ok || result.error) {
	            const errMsg = result.error?.message || result.error || `HTTP ${res.status}`;
	            this.onError(errMsg);
	            return;
	        }

	        const replyText = result.message?.content ?? "";
	        this.onSuccessful(replyText);

	    } catch (err) {
	    	this.onError(err);
	    }
	}
	

	
}
