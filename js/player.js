class Player{
    constructor(x,y){
        this.x = x;
        this.y = y;

        this.width = 65;
        this.height = 40;

        this.hitboxWidth = 35;
        this.hitboxHeight = 22;
        
        this.velocity = 0;
        this.gravity = 0.2;
        this.jumpStr = -5;
        this.rotation = 0;

        this.image = new Image();
        this.image.src = "assets/images/chicken.png";

        this.particles = [];
    }

    //Gravity
    update(){
        this.velocity += this.gravity;
        this.y += this.velocity;

        if(this.y < this.height/2){
            this.y = this.height/2;
            this.velocity = 0;
        }
    }

    updateAnimation(){
        let targetRotation;
        if(this.velocity < 0){
            targetRotation = -0.4;
        }
        else{
            targetRotation = 0.7;
        }

        this.rotation += (targetRotation - this.rotation) *0.12;
    }

    //Jumping
    jump(){
        this.velocity = this.jumpStr;

        for(let i=0; i <8; i++){
            this.particles.push(new Particle(this.x - 20, this.y - 10));
        }
    }

    //tempChicken
    draw(ctx){
        
    ctx.save();

    // Move to player position
    ctx.translate(this.x, this.y);

    // Rotate chicken
    ctx.rotate(this.rotation);

    // Draw chicken image
    if(this.image.complete && this.image.naturalWidth > 0){

        ctx.drawImage(
            this.image,
            -this.width / 2,
            -this.height / 2,
            this.width,
            this.height
        );

    }

    ctx.restore();

    }

    updateParticles(){
    this.particles.forEach(particle =>{
        particle.update();
    });

    // Remove particles that have disappeared
    this.particles = this.particles.filter(
        particle => !particle.isDead()
    );
}
    drawParticle(ctx){
        this.particles.forEach(particle =>{particle.draw(ctx)});
    }

}