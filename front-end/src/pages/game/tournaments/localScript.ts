import { getCustomization } from '../../../store/gameCustomization'
import { Game3DRenderer } from '../game3D';
import { t } from '../../i18n/index.js';

interface TournamentPlayer {
  name: string;
  controls: 'ws' | 'arrows';
}

interface TournamentMatch {
  player1: TournamentPlayer;
  player2: TournamentPlayer;
  winner?: TournamentPlayer;
  score?: { player1: number; player2: number };
}

interface TournamentState {
  players: TournamentPlayer[];
  semifinals: [TournamentMatch, TournamentMatch];
  final?: TournamentMatch;
  champion?: TournamentPlayer;
  currentMatch?: TournamentMatch;
  gameInProgress: boolean;
}

class LocalTournament {
  private state: TournamentState | null = null;
  private gameCanvas: HTMLCanvasElement | null = null;
  private gameCtx: CanvasRenderingContext2D | null = null;
  private game3DRenderer: Game3DRenderer | null = null;
  private gameLoop: number | null = null;
  private gameState: any = null;
  private readonly STORAGE_KEY = 'localTournamentState';

  constructor() {
    this.initEventListeners();
    this.loadTournamentState();
  }

  private initEventListeners() {
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      
      if (target.id === 'start-tournament') {
        this.startTournament();
      } else if (target.id === 'play-match1') {
        this.playMatch(0);
      } else if (target.id === 'play-match2') {
        this.playMatch(1);
      } else if (target.id === 'play-final') {
        this.playFinal();
      } else if (target.id === 'new-tournament') {
        this.resetTournament();
      }
    });
  }

  private startTournament() {
    const player1Input = document.getElementById('player1') as HTMLInputElement;
    const player2Input = document.getElementById('player2') as HTMLInputElement;
    const player3Input = document.getElementById('player3') as HTMLInputElement;
    const player4Input = document.getElementById('player4') as HTMLInputElement;

    if (!player1Input || !player2Input || !player3Input || !player4Input) {
      alert('Oyuncu input alanları bulunamadı!');
      return;
    }

    const players = [
      player1Input.value.trim(),
      player2Input.value.trim(),
      player3Input.value.trim(),
      player4Input.value.trim()
    ];

    if (players.some(name => !name)) {
      alert(t('tournament.fillAllNames'));
      return;
    }

    if (new Set(players).size !== players.length) {
      alert(t('tournament.uniqueNames'));
      return;
    }

    const shuffledPlayers = [...players].sort(() => Math.random() - 0.5);

    this.state = {
      players: shuffledPlayers.map((name, index) => ({
        name,
        controls: index % 2 === 0 ? 'ws' as const : 'arrows' as const
      })),
      semifinals: [
        {
          player1: { name: shuffledPlayers[0], controls: 'ws' },
          player2: { name: shuffledPlayers[1], controls: 'arrows' }
        },
        {
          player1: { name: shuffledPlayers[2], controls: 'ws' },
          player2: { name: shuffledPlayers[3], controls: 'arrows' }
        }
      ],
      gameInProgress: false
    };

    this.saveTournamentState();
    this.showBracket();
  }

  private showBracket() {
    if (!this.state) return;

    const setupDiv = document.getElementById('tournament-setup');
    const bracketDiv = document.getElementById('tournament-bracket');
    
    if (setupDiv) setupDiv.classList.add('hidden');
    if (bracketDiv) bracketDiv.classList.remove('hidden');

    this.updateMatchDisplay('match1', this.state.semifinals[0]);
    this.updateMatchDisplay('match2', this.state.semifinals[1]);

    this.clearMatchDisplay('final');
  }

  private updateMatchDisplay(matchId: string, match: TournamentMatch) {
    const player1El = document.getElementById(`${matchId}-player1`);
    const player2El = document.getElementById(`${matchId}-player2`);
    const resultEl = document.getElementById(`${matchId}-result`);
    const winnerEl = document.getElementById(`${matchId}-winner`);
    const playBtn = document.getElementById(`play-${matchId}`) as HTMLButtonElement;

    if (player1El) player1El.textContent = match.player1.name;
    if (player2El) player2El.textContent = match.player2.name;

    if (match.winner) {
      if (resultEl) resultEl.classList.remove('hidden');
      if (winnerEl) winnerEl.textContent = match.winner.name;
      if (playBtn) {
        playBtn.textContent = t('tournament.completed');
        playBtn.disabled = true;
        playBtn.classList.add('bg-gray-600');
      }
    } else {
      if (resultEl) resultEl.classList.add('hidden');
      if (playBtn) {
        playBtn.disabled = false;
        playBtn.classList.remove('bg-gray-600');
      }
    }
  }

  private clearMatchDisplay(matchId: string) {
    const player1El = document.getElementById(`${matchId}-player1`);
    const player2El = document.getElementById(`${matchId}-player2`);
    const resultEl = document.getElementById(`${matchId}-result`);
    const playBtn = document.getElementById(`play-${matchId}`) as HTMLButtonElement;

    if (player1El) player1El.textContent = '-';
    if (player2El) player2El.textContent = '-';
    if (resultEl) resultEl.classList.add('hidden');
    if (playBtn) {
      playBtn.disabled = true;
      playBtn.classList.add('bg-gray-600');
    }
  }

  private playMatch(matchIndex: number) {
    if (!this.state || this.state.gameInProgress) return;

    const match = this.state.semifinals[matchIndex];
    if (match.winner) return;

    this.state.currentMatch = match;
    this.state.gameInProgress = true;
    this.startGame(match);
  }

  private playFinal() {
    if (!this.state || !this.state.final || this.state.gameInProgress) return;

    this.state.currentMatch = this.state.final;
    this.state.gameInProgress = true;
    this.startGame(this.state.final);
  }

  private startGame(match: TournamentMatch) {
    const bracketDiv = document.getElementById('tournament-bracket');
    const gameDiv = document.getElementById('game-area');
    
    if (bracketDiv) bracketDiv.classList.add('hidden');
    if (gameDiv) gameDiv.classList.remove('hidden');
    
    this.hideSidebarAndNavbar();

    const playersEl = document.getElementById('current-match-players');
    if (playersEl) {
      playersEl.textContent = `${match.player1.name} vs ${match.player2.name}`;
    }

    const p1ScoreEl = document.getElementById('p1Score');
    const p2ScoreEl = document.getElementById('p2Score');
    if (p1ScoreEl) p1ScoreEl.textContent = `${match.player1.name}: 0`;
    if (p2ScoreEl) p2ScoreEl.textContent = `${match.player2.name}: 0`;

    const statusEl = document.getElementById('status');
    if (statusEl) {
      statusEl.textContent = `${match.player1.name} (W/S) vs ${match.player2.name} (↑/↓)`;
    }

    this.gameCanvas = document.getElementById('pong') as HTMLCanvasElement;
    if (!this.gameCanvas) {
      console.error('Game canvas bulunamadı!');
      return;
    }

    try {
      this.game3DRenderer = new Game3DRenderer(this.gameCanvas);
      console.log('🏆 Turnuva 3D Renderer başarıyla başlatıldı!');
    } catch (error) {
      console.warn('⚠️ Turnuva 3D renderer başlatılamadı, 2D fallback kullanılıyor:', error);
      this.game3DRenderer = null;
      
      this.gameCtx = this.gameCanvas.getContext('2d');
      if (!this.gameCtx) {
        console.error('Canvas context alınamadı!');
        return;
      }
    }

    this.initGameState(match);
    this.startGameLoop();
  }

  private initGameState(match: TournamentMatch) {
    this.gameState = {
      ball: {
        x: 400,
        y: 200,
        dx: 5 * (Math.random() > 0.5 ? 1 : -1),
        dy: 3 * (Math.random() > 0.5 ? 1 : -1),
        radius: 8
      },
      paddles: {
        left: {
          x: 20,
          y: 160,
          width: 15,
          height: 80,
          dy: 0,
          player: match.player1
        },
        right: {
          x: 765,
          y: 160,
          width: 15,
          height: 80,
          dy: 0,
          player: match.player2
        }
      },
      score: {
        left: 0,
        right: 0
      },
      keys: {},
      gameRunning: true,
      winScore: 5
    };

    this.addGameEventListeners();
  }

  private addGameEventListeners() {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!this.gameState) return;
      this.gameState.keys[e.key.toLowerCase()] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (!this.gameState) return;
      this.gameState.keys[e.key.toLowerCase()] = false;
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);

    this.gameState.keyDownListener = handleKeyDown;
    this.gameState.keyUpListener = handleKeyUp;
  }

  private startGameLoop() {
    const gameLoop = () => {
      if (!this.gameState || !this.gameState.gameRunning) return;

      this.updateGame();
      this.renderGame();

      this.gameLoop = requestAnimationFrame(gameLoop);
    };

    gameLoop();
  }

  private updateGame() {
    if (!this.gameState) return;

    const { ball, paddles, keys, score } = this.gameState;

    const paddleSpeed = 7;

    if (keys['w']) paddles.left.dy = -paddleSpeed;
    else if (keys['s']) paddles.left.dy = paddleSpeed;
    else paddles.left.dy = 0;

    if (keys['arrowup']) paddles.right.dy = -paddleSpeed;
    else if (keys['arrowdown']) paddles.right.dy = paddleSpeed;
    else paddles.right.dy = 0;

    paddles.left.y += paddles.left.dy;
    paddles.right.y += paddles.right.dy;

    const maxPaddleY = 400 - 80;
    paddles.left.y = Math.max(0, Math.min(maxPaddleY, paddles.left.y));
    paddles.right.y = Math.max(0, Math.min(maxPaddleY, paddles.right.y));

    ball.x += ball.dx;
    ball.y += ball.dy;

    if (ball.y <= ball.radius || ball.y >= 400 - ball.radius) {
      ball.dy = -ball.dy;
    }

    const leftPaddleHit = (
      ball.dx < 0 &&
      ball.x <= paddles.left.x + paddles.left.width &&
      ball.x + ball.radius >= paddles.left.x &&
      ball.y + ball.radius >= paddles.left.y &&
      ball.y - ball.radius <= paddles.left.y + paddles.left.height
    );

    const rightPaddleHit = (
      ball.dx > 0 &&
      ball.x + ball.radius >= paddles.right.x &&
      ball.x - ball.radius <= paddles.right.x + paddles.right.width &&
      ball.y + ball.radius >= paddles.right.y &&
      ball.y - ball.radius <= paddles.right.y + paddles.right.height
    );

    if (leftPaddleHit) {
      ball.dx = Math.min(Math.abs(ball.dx) + 3, 17);
      ball.x = paddles.left.x + paddles.left.width + 1;
      const diff = ball.y - (paddles.left.y + paddles.left.height / 2);
      ball.dy = diff * 0.12;
    }

    if (rightPaddleHit) {
      ball.dx = -Math.min(Math.abs(ball.dx) + 3, 17);
      ball.x = paddles.right.x - ball.radius - 1;
      const diff = ball.y - (paddles.right.y + paddles.right.height / 2);
      ball.dy = diff * 0.12;
    }

    if (ball.x < 0) {
      score.right++;
      this.resetBall();
    } else if (ball.x > 800) {
      score.left++;
      this.resetBall();
    }

    const p1ScoreEl = document.getElementById('p1Score');
    const p2ScoreEl = document.getElementById('p2Score');
    if (p1ScoreEl && this.state && this.state.currentMatch) {
      p1ScoreEl.textContent = `${this.state.currentMatch.player1.name}: ${score.left}`;
    }
    if (p2ScoreEl && this.state && this.state.currentMatch) {
      p2ScoreEl.textContent = `${this.state.currentMatch.player2.name}: ${score.right}`;
    }

    if (score.left >= this.gameState.winScore || score.right >= this.gameState.winScore) {
      this.endGame();
    }
  }

  private resetBall() {
    if (!this.gameState) return;

    this.gameState.ball.x = 400;
    this.gameState.ball.y = 200;
    this.gameState.ball.dx = 5 * (Math.random() > 0.5 ? 1 : -1);
    this.gameState.ball.dy = 3 * (Math.random() > 0.5 ? 1 : -1);
  }

  private renderGame() {
    if (!this.gameState) return;

    if (this.game3DRenderer) {
      const { ball, paddles } = this.gameState;
      
      this.game3DRenderer.updateGameState({
        player1: { x: paddles.left.x, y: paddles.left.y, score: this.gameState.score.left },
        player2: { x: paddles.right.x, y: paddles.right.y, score: this.gameState.score.right },
        ball: { x: ball.x, y: ball.y, dx: ball.dx, dy: ball.dy },
        gameStarted: true,
        gameOver: false,
        winner: ''
      });
    } else if (this.gameCtx) {
      const { ball, paddles } = this.gameState;
      const customization = getCustomization();

      this.gameCtx.fillStyle = customization.backgroundColor;
      this.gameCtx.fillRect(0, 0, 800, 400);

      this.gameCtx.strokeStyle = '#fff';
      this.gameCtx.setLineDash([5, 5]);
      this.gameCtx.beginPath();
      this.gameCtx.moveTo(400, 0);
      this.gameCtx.lineTo(400, 400);
      this.gameCtx.stroke();
      this.gameCtx.setLineDash([]);

      this.gameCtx.fillStyle = customization.paddle1Color;
      this.gameCtx.fillRect(paddles.left.x, paddles.left.y, paddles.left.width, paddles.left.height);
      
      this.gameCtx.fillStyle = customization.paddle2Color;
      this.gameCtx.fillRect(paddles.right.x, paddles.right.y, paddles.right.width, paddles.right.height);

      this.gameCtx.fillStyle = customization.ballColor;
      this.gameCtx.beginPath();
      this.gameCtx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      this.gameCtx.fill();
    }
  }

  private endGame() {
    if (!this.gameState || !this.state) return;

    this.gameState.gameRunning = false;
    
    if (this.gameState.keyDownListener) {
      document.removeEventListener('keydown', this.gameState.keyDownListener);
    }
    if (this.gameState.keyUpListener) {
      document.removeEventListener('keyup', this.gameState.keyUpListener);
    }

    if (this.gameLoop) {
      cancelAnimationFrame(this.gameLoop);
      this.gameLoop = null;
    }

    if (this.game3DRenderer) {
      this.game3DRenderer.dispose();
      this.game3DRenderer = null;
    }

    const winner = this.gameState.score.left > this.gameState.score.right 
      ? this.state.currentMatch!.player1 
      : this.state.currentMatch!.player2;

    this.state.currentMatch!.winner = winner;
    this.state.currentMatch!.score = {
      player1: this.gameState.score.left,
      player2: this.gameState.score.right
    };

    this.state.gameInProgress = false;
    this.state.currentMatch = undefined;

    this.saveTournamentState();

    setTimeout(() => {
      this.returnToBracket();
    }, 2000);
  }

  private returnToBracket() {
    if (!this.state) return;

    const bracketDiv = document.getElementById('tournament-bracket');
    const gameDiv = document.getElementById('game-area');
    
    if (bracketDiv) bracketDiv.classList.remove('hidden');
    if (gameDiv) gameDiv.classList.add('hidden');
    
    this.showSidebarAndNavbar();

    this.updateMatchDisplay('match1', this.state.semifinals[0]);
    this.updateMatchDisplay('match2', this.state.semifinals[1]);

    if (this.state.semifinals[0].winner && this.state.semifinals[1].winner) {
      if (!this.state.final) {
        this.state.final = {
          player1: this.state.semifinals[0].winner,
          player2: this.state.semifinals[1].winner
        };
      }
      
      this.updateMatchDisplay('final', this.state.final);
      
      const finalBtn = document.getElementById('play-final') as HTMLButtonElement;
      if (finalBtn && !this.state.final.winner) {
        finalBtn.disabled = false;
        finalBtn.classList.remove('bg-gray-600');
      }
    }

    if (this.state.final && this.state.final.winner) {
      this.state.champion = this.state.final.winner;
      const championEl = document.getElementById('final-winner');
      if (championEl) {
        championEl.textContent = this.state.champion.name;
      }
      const finalResultEl = document.getElementById('final-result');
      if (finalResultEl) {
        finalResultEl.classList.remove('hidden');
      }
    }
  }

  private resetTournament() {
    this.state = null;
    this.clearTournamentState();
    
    const setupDiv = document.getElementById('tournament-setup');
    const bracketDiv = document.getElementById('tournament-bracket');
    const gameDiv = document.getElementById('game-area');
    
    if (setupDiv) setupDiv.classList.remove('hidden');
    if (bracketDiv) bracketDiv.classList.add('hidden');
    if (gameDiv) gameDiv.classList.add('hidden');

    const inputs = ['player1', 'player2', 'player3', 'player4'];
    inputs.forEach(id => {
      const input = document.getElementById(id) as HTMLInputElement;
      if (input) input.value = '';
    });
  }

  private saveTournamentState() {
    if (this.state) {
      try {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
      } catch (error) {
        console.error('Turnuva durumu kaydedilemedi:', error);
      }
    }
  }

  private loadTournamentState() {
    try {
      const savedState = localStorage.getItem(this.STORAGE_KEY);
      if (savedState) {
        this.state = JSON.parse(savedState);
        this.restoreTournamentUI();
      }
    } catch (error) {
      console.error('Turnuva durumu yüklenemedi:', error);
      this.clearTournamentState();
    }
  }

  private clearTournamentState() {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('Turnuva durumu temizlenemedi:', error);
    }
  }

  private restoreTournamentUI() {
    if (!this.state) return;

    if (this.state.players.length > 0) {
      this.showBracket();
      
      if (this.state.semifinals[0].winner && this.state.semifinals[1].winner) {
        if (!this.state.final) {
          this.state.final = {
            player1: this.state.semifinals[0].winner,
            player2: this.state.semifinals[1].winner
          };
        }
        
        this.updateMatchDisplay('final', this.state.final);
        
        const finalBtn = document.getElementById('play-final') as HTMLButtonElement;
        if (finalBtn && !this.state.final.winner) {
          finalBtn.disabled = false;
          finalBtn.classList.remove('bg-gray-600');
        }
      }

      if (this.state.final && this.state.final.winner) {
        this.state.champion = this.state.final.winner;
        const championEl = document.getElementById('final-winner');
        if (championEl) {
          championEl.textContent = this.state.champion.name;
        }
        const finalResultEl = document.getElementById('final-result');
        if (finalResultEl) {
          finalResultEl.classList.remove('hidden');
        }
      }
    }
  }

  private hideSidebarAndNavbar(): void {
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.querySelector('.sidebar-toggle');
    
    if (sidebar) {
      sidebar.style.display = 'none';
    }
    if (sidebarToggle) {
      (sidebarToggle as HTMLElement).style.display = 'none';
    }
    
    const navbar = document.getElementById('navbar');
    const nav = document.querySelector('nav');
    
    if (navbar) {
      navbar.style.display = 'none';
    }
    if (nav) {
      nav.style.display = 'none';
    }
    
    const mainContainer = document.querySelector('.main-container');
    const appContainer = document.getElementById('app');
    
    if (mainContainer) {
      (mainContainer as HTMLElement).style.marginLeft = '0';
      (mainContainer as HTMLElement).style.width = '100%';
    }
    if (appContainer) {
      appContainer.style.paddingLeft = '0';
    }
  }

  private showSidebarAndNavbar(): void {
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.querySelector('.sidebar-toggle');
    
    if (sidebar) {
      sidebar.style.display = '';
    }
    if (sidebarToggle) {
      (sidebarToggle as HTMLElement).style.display = '';
    }
    
    const navbar = document.getElementById('navbar');
    const nav = document.querySelector('nav');
    
    if (navbar) {
      navbar.style.display = '';
    }
    if (nav) {
      nav.style.display = '';
    }
    
    const mainContainer = document.querySelector('.main-container');
    const appContainer = document.getElementById('app');
    
    if (mainContainer) {
      (mainContainer as HTMLElement).style.marginLeft = '';
      (mainContainer as HTMLElement).style.width = '';
    }
    if (appContainer) {
      appContainer.style.paddingLeft = '';
    }
  }
}

export function initLocalTournament() {
  new LocalTournament();
}
