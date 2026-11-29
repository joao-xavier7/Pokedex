import { Component, signal, HostListener, OnInit, WritableSignal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {

  protected readonly title = signal('pokedex');

  pokemon: WritableSignal<any> = signal(null);

  pokemons: WritableSignal<any[]>= signal([]);
  offset: number = 0;
  carregando = signal(false);
  temMais = signal(true);

  ngOnInit() {
    this.carregarPokemons();
  }

  async buscarPokemon(nome: string) {

    const resposta = await fetch(
      'https://pokeapi.co/api/v2/pokemon/' + nome.toLowerCase()
    );

    if (!resposta.ok) {
      alert('Pokemon não encontrado!');
      return;
    }

    const dados = await resposta.json();

    this.pokemon.set( {
      nome: dados.name,
      imagem: dados.sprites.other['official-artwork'].front_default,
      peso: dados.weight / 10,
      altura: dados.height / 10,
      tipo: dados.types.map((item: any) => item.type.name).join(', ')
    });
  }

  async carregarPokemons() {

    if (this.carregando() || !this.temMais) {
      return;
    }

    this.carregando.set(true);

    try {

      const resposta = await fetch(
        `https://pokeapi.co/api/v2/pokemon?limit=20&offset=${this.offset}`
      );

      const dados = await resposta.json();
      console.log(dados)

      const novosPokemons = dados.results.map((p: any) => {

        const id = Number(p.url.split('/')[6]);

        return {
          id: id,
          nome: p.name,
          imagem: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
        };

      }); 
      console.log(novosPokemons);

      this.pokemons.set ([...this.pokemons(), ...novosPokemons]);

      this.offset += dados.results.length;

      this.temMais.set (dados.next !== null);

    } catch (erro) {

      console.error('Erro ao carregar Pokémon:', erro);

    } finally {

      this.carregando.set (false);

    }
  }

  @HostListener('window:scroll')
  aoRolar() {

    if (
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 300
    ) {

      this.carregarPokemons();

    }

  }

}   