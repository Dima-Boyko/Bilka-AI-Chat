
class Girl_Animation{

	constructor(){

		this.motions = [
			'tap_body',
			'flick_head',
			'shake',
			'pinch_in',
			'pinch_out'
		];

		this.model = null;
    	this.app = null;
    	this.modelUrl = "https://cdn.jsdelivr.net/gh/guansss/pixi-live2d-display/test/assets/shizuku/shizuku.model.json";

		this.init();
	}

	async init(){

	    this.app = new PIXI.Application({
	      view: document.getElementById("canvas"),
	      autoStart: true,
	      resizeTo: document.getElementById("stage-wrap"),
	      backgroundAlpha: 0
	    });

	    this.model = await PIXI.live2d.Live2DModel.from(this.modelUrl);
	    this.app.stage.addChild(this.model);

	    //PIXI.live2d.config.sound = false;
	    
	    // Підганяємо розмір і позицію під контейнер
	    this.model.scale.set(0.28);
	    this.model.x = this.app.view.width / 2 - (this.model.width * 0.28 * 0) ; // корекція нижче
	    this.model.anchor.set(0.5, 0);
	    this.model.x = this.app.view.width / 2;
	    this.model.y = 20;

	    // Клік прямо по персонажу теж викликає стандартну реакцію моделі
	    this.model.on("hit", (hitAreas) => {
	      if (hitAreas.includes("body")) this.playMotion("tap_body");
	      if (hitAreas.includes("head")) this.playMotion("flick_head");
	    });
    }

	playMotion(group) {
		if (this.model) this.model.motion(group);
	}

	playExpression(name) {
		if (this.model) this.model.expression(name);
	}

	setSound(sound = true) {
		if (PIXI?.live2d?.config) {
			PIXI.live2d.config.sound = Boolean(sound);
		}
	}
	Command(text=''){

		this.motions.forEach((item)=>{
			if(text.includes('['+item+']')){
				console.log(item);
				this.playMotion(item);
			}
		});
	}

	CommandClear(text=''){

		this.motions.forEach((item)=>{
			if(text.includes('['+item+']')){
				text = text.replace('['+item+']', ""); 
			}
		});

		return text;
	}

	destroy() {
        if (this.app) {
            // Знімаємо слухачі подій з моделі, якщо вони є
            if (this.model) {
                this.model.off();
            }
            // Повністю нищимо PIXI Application та WebGL контекст
            this.app.destroy(true, {
                children: true,
                texture: true,
                baseTexture: true
            });
            this.app = null;
            this.model = null;
        }
    }

}


