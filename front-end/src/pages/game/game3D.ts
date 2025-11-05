import { 
  Engine, 
  Scene, 
  HemisphericLight, 
  Vector3, 
  MeshBuilder, 
  StandardMaterial, 
  Color3, 
  Mesh, 
  FreeCamera 
} from '@babylonjs/core';
import { getCustomization } from '../../store/gameCustomization'

interface Game3DState {
  player1: { x: number; y: number; score: number; username?: string };
  player2: { x: number; y: number; score: number; username?: string };
  ball: { x: number; y: number; dx: number; dy: number };
  gameStarted: boolean;
  gameOver: boolean;
  winner: string;
}

export class Game3DRenderer {
  private engine!: Engine;
  private scene!: Scene;
  private camera!: FreeCamera;
  private canvas: HTMLCanvasElement;
  
  private paddle1!: Mesh;
  private paddle2!: Mesh;
  private ball!: Mesh;
  private ground!: Mesh;
  private walls: Mesh[];
  
  private paddle1Material!: StandardMaterial;
  private paddle2Material!: StandardMaterial;
  private ballMaterial!: StandardMaterial;
  private groundMaterial!: StandardMaterial;
  
  private readonly GAME_WIDTH = 20;
  private readonly GAME_HEIGHT = 12;
  private readonly PADDLE_WIDTH = 0.3;
  private readonly PADDLE_HEIGHT = 2.5;
  private readonly PADDLE_DEPTH = 0.5;
  private readonly BALL_SIZE = 0.3;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.walls = [];
    this.initBabylon();
  }

  private initBabylon(): void {
    console.log('🎮 3D Renderer başlatılıyor...', this.canvas);
    
    console.log('Canvas boyutları:', this.canvas.width, 'x', this.canvas.height);
    
    const existingContext = (this.canvas as any).getContext;
    console.log('Canvas context fonksiyonu mevcut:', !!existingContext);
    
    const testCanvas = document.createElement('canvas');
    testCanvas.width = 100;
    testCanvas.height = 100;
    const testGl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
    
    if (!testGl) {
      console.error('❌ WebGL hiç desteklenmiyor (test canvas)');
      throw new Error('WebGL desteklenmiyor');
    }
    
    console.log('✅ WebGL test canvas\'ta çalışıyor');
    const gl = testGl as WebGLRenderingContext;
    console.log('WebGL Vendor:', gl.getParameter(gl.VENDOR));
    console.log('WebGL Renderer:', gl.getParameter(gl.RENDERER));
    
    console.log('Asıl canvas\'ta WebGL deneniyor...');
    
    const context2d = this.canvas.getContext('2d');
    if (context2d) {
      console.log('⚠️ Canvas\'ta 2D context bulundu, temizleniyor...');
    }
    
    const parent = this.canvas.parentNode;
    const newCanvas = document.createElement('canvas');
    newCanvas.id = this.canvas.id;
    newCanvas.className = this.canvas.className;
    newCanvas.width = this.canvas.width;
    newCanvas.height = this.canvas.height;
    newCanvas.style.cssText = this.canvas.style.cssText;
    
    if (parent) {
      parent.replaceChild(newCanvas, this.canvas);
      this.canvas = newCanvas;
      console.log('✅ Canvas yeniden oluşturuldu');
    }
    
    const finalGl = this.canvas.getContext('webgl') || this.canvas.getContext('experimental-webgl');
    if (!finalGl) {
      console.error('❌ Yeni canvas\'ta da WebGL alınamadı');
      throw new Error('Canvas WebGL context desteklenmiyor');
    }
    
    console.log('✅ Yeni canvas\'ta WebGL başarılı!');
    
    try {
      this.engine = new Engine(this.canvas, false, {
        antialias: false,
        stencil: false,
        preserveDrawingBuffer: false,
        alpha: false,
        failIfMajorPerformanceCaveat: false
      });
      console.log('✅ Babylon.js Engine oluşturuldu');
      
      this.scene = new Scene(this.engine);
      console.log('✅ Babylon.js Scene oluşturuldu');
      
      const customization = getCustomization();
      const bgColor = this.hexToColor3(customization.backgroundColor);
      this.scene.clearColor = new Color3(bgColor.r, bgColor.g, bgColor.b).toColor4();
      
      this.setupCamera();
      this.setupLighting();
      this.createGameObjects();
      this.setupMaterials();
      
      console.log('✅ 3D objeler oluşturuldu');
      
      this.engine.runRenderLoop(() => {
        this.scene.render();
      });
      
      console.log('🚀 3D Renderer başarıyla başlatıldı!');
      
      window.addEventListener('resize', () => {
        this.engine.resize();
      });
      
    } catch (error) {
      console.error('❌ 3D Renderer hatası:', error);
      throw new Error('3D Renderer başlatılamadı: ' + error);
    }
  }

  private setupCamera(): void {
    this.camera = new FreeCamera('camera', new Vector3(0, 15, -8), this.scene);
    this.camera.setTarget(new Vector3(0, 0, 0));
    
    this.camera.inputs.clear();
  }

  private setupLighting(): void {
    const light = new HemisphericLight('light', new Vector3(0, 1, 0), this.scene);
    light.intensity = 0.8;
    
    const dirLight = new HemisphericLight('dirLight', new Vector3(-1, -1, -1), this.scene);
    dirLight.intensity = 0.5;
  }

  private createGameObjects(): void {
    this.ground = MeshBuilder.CreateGround('ground', { 
      width: this.GAME_WIDTH, 
      height: this.GAME_HEIGHT 
    }, this.scene);
    
    this.paddle1 = MeshBuilder.CreateBox('paddle1', {
      width: this.PADDLE_WIDTH,
      height: this.PADDLE_DEPTH,
      depth: this.PADDLE_HEIGHT
    }, this.scene);
    this.paddle1.position.x = -this.GAME_WIDTH / 2 + 0.5;
    this.paddle1.position.y = this.PADDLE_DEPTH / 2;
    
    this.paddle2 = MeshBuilder.CreateBox('paddle2', {
      width: this.PADDLE_WIDTH,
      height: this.PADDLE_DEPTH,
      depth: this.PADDLE_HEIGHT
    }, this.scene);
    this.paddle2.position.x = this.GAME_WIDTH / 2 - 0.5;
    this.paddle2.position.y = this.PADDLE_DEPTH / 2;
    
    console.log('Paddle boyutları:', {
      width: this.PADDLE_WIDTH,
      height: this.PADDLE_DEPTH, 
      depth: this.PADDLE_HEIGHT
    });
    console.log('Paddle pozisyonları:', {
      paddle1X: this.paddle1.position.x,
      paddle2X: this.paddle2.position.x,
      sahaMerkezi: 0,
      sahaGenişliği: this.GAME_WIDTH
    });
    
    this.ball = MeshBuilder.CreateSphere('ball', { 
      diameter: this.BALL_SIZE 
    }, this.scene);
    this.ball.position.y = this.BALL_SIZE / 2;
    
    this.createWalls();
  }

  private createWalls(): void {
    const wallDepth = 0.5;
  const halfWallDepth = wallDepth / 2;
  const halfGameHeight = this.GAME_HEIGHT / 2;

  const topWall = MeshBuilder.CreateBox('topWall', {
    width: this.GAME_WIDTH,
    height: 1,
    depth: wallDepth
  }, this.scene);
  topWall.position.y = 0.5;
  topWall.position.z = halfGameHeight + halfWallDepth;

  const bottomWall = MeshBuilder.CreateBox('bottomWall', {
    width: this.GAME_WIDTH,
    height: 1,
    depth: wallDepth
  }, this.scene);
  bottomWall.position.y = 0.5;
  bottomWall.position.z = -halfGameHeight - halfWallDepth;

  this.walls.push(topWall, bottomWall);
  }

  private setupMaterials(): void {
    const customization = getCustomization();
    
    this.groundMaterial = new StandardMaterial('groundMaterial', this.scene);
    this.groundMaterial.diffuseColor = new Color3(0.1, 0.1, 0.1);
    this.ground.material = this.groundMaterial;
    
    this.paddle1Material = new StandardMaterial('paddle1Material', this.scene);
    const paddle1Color = this.hexToColor3(customization.paddle1Color);
    this.paddle1Material.diffuseColor = paddle1Color;
    this.paddle1Material.emissiveColor = new Color3(paddle1Color.r * 0.2, paddle1Color.g * 0.2, paddle1Color.b * 0.2);
    this.paddle1.material = this.paddle1Material;
    
    this.paddle2Material = new StandardMaterial('paddle2Material', this.scene);
    const paddle2Color = this.hexToColor3(customization.paddle2Color);
    this.paddle2Material.diffuseColor = paddle2Color;
    this.paddle2Material.emissiveColor = new Color3(paddle2Color.r * 0.2, paddle2Color.g * 0.2, paddle2Color.b * 0.2);
    this.paddle2.material = this.paddle2Material;
    
    this.ballMaterial = new StandardMaterial('ballMaterial', this.scene);
    const ballColor = this.hexToColor3(customization.ballColor);
    this.ballMaterial.diffuseColor = ballColor;
    this.ballMaterial.emissiveColor = new Color3(ballColor.r * 0.3, ballColor.g * 0.3, ballColor.b * 0.3);
    this.ball.material = this.ballMaterial;
    
    const wallMaterial = new StandardMaterial('wallMaterial', this.scene);
    wallMaterial.diffuseColor = new Color3(0.3, 0.3, 0.3);
    this.walls.forEach(wall => {
      wall.material = wallMaterial;
    });
  }

  private hexToColor3(hex: string): Color3 {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (result) {
      return new Color3(
        parseInt(result[1], 16) / 255,
        parseInt(result[2], 16) / 255,
        parseInt(result[3], 16) / 255
      );
    }
    return new Color3(1, 1, 1);
  }

  public updateGameState(gameState: Game3DState): void {
    if (!this.paddle1 || !this.paddle2 || !this.ball) {
      return;
    }
    
    const paddle1Z = this.mapY2DTo3DZ(gameState.player1.y);
    const paddle2Z = this.mapY2DTo3DZ(gameState.player2.y);
    
    this.paddle1.position.z = paddle1Z;
    this.paddle2.position.z = paddle2Z;
    
    this.ball.position.x = (gameState.ball.x - 400) * (this.GAME_WIDTH / 800);
    this.ball.position.z = this.mapBallY2DTo3DZ(gameState.ball.y);
    
    this.ball.rotation.x += 0.05;
    this.ball.rotation.z += 0.05;
  }

  private mapY2DTo3DZ(y2D: number): number {

    
    const maxY = 300;
    const y2DNormalized = Math.max(0, Math.min(maxY, y2D)) / maxY;
    
    const maxZ = (this.GAME_HEIGHT / 2) - (this.PADDLE_HEIGHT / 2);
    const minZ = -(this.GAME_HEIGHT / 2) + (this.PADDLE_HEIGHT / 2);
    
    const z3D = maxZ - (y2DNormalized * (maxZ - minZ));
    
    return z3D;
  }

  private mapBallY2DTo3DZ(y2D: number): number {
    
    const maxY = 400;
    const y2DNormalized = Math.max(0, Math.min(maxY, y2D)) / maxY;
    
    const maxZ = this.GAME_HEIGHT / 2;
    const minZ = -this.GAME_HEIGHT / 2;
    
    const z3D = maxZ - (y2DNormalized * (maxZ - minZ));
    
    return z3D;
  }

  public updateCustomization(): void {
    const customization = getCustomization();
    
    const bgColor = this.hexToColor3(customization.backgroundColor);
    this.scene.clearColor = new Color3(bgColor.r, bgColor.g, bgColor.b).toColor4();
    
    const paddle1Color = this.hexToColor3(customization.paddle1Color);
    this.paddle1Material.diffuseColor = paddle1Color;
    this.paddle1Material.emissiveColor = new Color3(paddle1Color.r * 0.2, paddle1Color.g * 0.2, paddle1Color.b * 0.2);
    
    const paddle2Color = this.hexToColor3(customization.paddle2Color);
    this.paddle2Material.diffuseColor = paddle2Color;
    this.paddle2Material.emissiveColor = new Color3(paddle2Color.r * 0.2, paddle2Color.g * 0.2, paddle2Color.b * 0.2);
    
    const ballColor = this.hexToColor3(customization.ballColor);
    this.ballMaterial.diffuseColor = ballColor;
    this.ballMaterial.emissiveColor = new Color3(ballColor.r * 0.3, ballColor.g * 0.3, ballColor.b * 0.3);
  }

  public dispose(): void {
    if (this.engine) {
      this.engine.dispose();
    }
  }

  public resize(): void {
    if (this.engine) {
      this.engine.resize();
    }
  }
}
