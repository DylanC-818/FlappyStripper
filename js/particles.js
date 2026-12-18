class Particle{
    constructor(x,y){
        this.x = x;
        this.y = y;

        this.size = Math.random() * 4 + 2;

        this.velocityX = (Math.random() - 0.5) * 2;
        this.velocityY = (Math.random() - 0.5) * 2;

        this.alpha = 1;
        this.decay = 0.03;
    }

    update(){
        this.x += this.velocityX;
        this.y += this.velocityY;

        this.alpha -= this.decay;
    }

    draw(ctx){
        ctx.save();

        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = "brown";

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    isDead(){
        return this.alpha <=0;
    }
}