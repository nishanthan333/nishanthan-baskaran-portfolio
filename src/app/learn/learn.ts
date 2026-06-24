import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-learn',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './learn.html',
  styleUrl: './learn.scss',
})
export class Learn {}
