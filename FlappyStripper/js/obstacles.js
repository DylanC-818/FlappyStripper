class PolePair{
    constructor(x, gapY){
        //position
        this.x =x;

        //Dimensions
        this.width = 55;
        this.gapHeight = 170;

        //Gap Position
        this.gapY = gapY;

        this.stripeOffset = 0;

        this.scored = false;
    }

    //Move Poles
    update(speed){
        this.x -= speed;
        this.stripeOffset += 1.5;

        if(this.stripeOffset >= 38)
            this.stripeOffset = 0;
    }

    //Draw Poles
    draw(ctx, groundY){

       const topHeight = this.gapY - this.gapHeight/2;
       const bottomY = this.gapY + this.gapHeight/2;
       const bottomHeight = groundY - bottomY;

       const stripeOffset = this.stripeOffset;

       function drawPole(x,y,width,height){
        ctx.save();

        ctx.beginPath();
        ctx.roundRect(x,y,width,height,4);
        ctx.clip();

        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(x,y,width,height);

        ctx.save();

        ctx.translate(x+width/2, y+height/2);
        ctx.rotate(-0.6);

        const stripeWidth = 18;
        const spacing = 38;

        for(let i = -height *2; i <height *2; i +=spacing){
            const stripeY = i + stripeOffset;

            ctx.fillStyle = ("#D62828");
            ctx.fillRect(-width*2,i,width*4, stripeWidth);

            ctx.fillStyle = ("#2455A4");
            ctx.fillRect(-width *2, i +stripeWidth, width *4, stripeWidth);
        }

        ctx.restore();

        const shading = ctx.createLinearGradient(x, 0, x +width, 0);

        shading.addColorStop(0, "rgba(0,0,0,0.25)");
        shading.addColorStop(0.25, "rgba(255,255,255,0.15)");
        shading.addColorStop(0.7, "rgba(255,255,255,0)");
        shading.addColorStop(1, "rgba(0,0,0,0.2)");
        
        ctx.fillStyle = shading;
        ctx.fillRect(x, y, width, height);
        ctx.restore();

        ctx.strokeStyle = "#333333";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.roundRect(x, y, width, height, 4);
        ctx.stroke();
       }

       //Top Pole
       drawPole(this.x, 0, this.width, topHeight);

       //Bottom Pole
       drawPole(this.x, bottomY, this.width, bottomHeight);
       
    }

    isOffScreen(){
        return this.x + this.width < 0;
    }
}