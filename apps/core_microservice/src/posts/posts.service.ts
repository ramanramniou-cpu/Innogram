import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreatePostDto } from './dto/create-post.dto.js';

import PostEntity from './post.entity.js';

export interface Post {
  id: number;
  title: string;
  content: string;
  authorId?: number;
}

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(PostEntity)
    private readonly postRepository: Repository<Post>,
  ) {}

  async create(createPostDto: any): Promise<PostEntity[]> {
    return await this.postRepository.save(createPostDto);
  }

  async findAll(): Promise<PostEntity[]> {
    return await this.postRepository.find();
  }
}
